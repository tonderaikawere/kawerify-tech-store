import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import process from "node:process"

import admin from "firebase-admin"

function looksLikeFirebaseUid(v) {
  if (!v) return false
  const s = String(v).trim()
  if (s === "allowlist") return false
  // Firebase Auth UID is commonly 28 chars, base64-ish / url-safe
  return /^[A-Za-z0-9_-]{20,128}$/.test(s) && s.length >= 24
}

function findServiceAccountJsonPath() {
  const candidates = []

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) candidates.push(process.env.GOOGLE_APPLICATION_CREDENTIALS)

  const cwd = process.cwd()
  candidates.push(path.join(cwd, "service-account.json"))
  candidates.push(path.join(cwd, "firebase-service-account.json"))
  candidates.push(cwd)

  const home = os.homedir()
  candidates.push(path.join(home, "Downloads"))
  candidates.push(path.join(home, "Desktop"))

  for (const c of candidates) {
    try {
      if (!c) continue

      if (String(c).toLowerCase().endsWith(".json")) {
        if (fs.existsSync(c)) return c
        continue
      }

      if (fs.existsSync(c) && fs.statSync(c).isDirectory()) {
        const files = fs.readdirSync(c)
        const match = files.find((f) => /firebase-adminsdk/i.test(f) && /\.json$/i.test(f))
        if (match) return path.join(c, match)
      }
    } catch {
      // ignore
    }
  }

  return null
}

function loadServiceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)

  const credsPath = findServiceAccountJsonPath()
  if (!credsPath) {
    throw new Error(
      "Missing service account credentials. Set FIREBASE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS, or place your firebase-adminsdk*.json in the project folder / Downloads.",
    )
  }

  return JSON.parse(fs.readFileSync(credsPath, "utf8"))
}

async function main() {
  const serviceAccount = loadServiceAccount()
  if (!admin.apps.length) {
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) })
  }

  const db = admin.firestore()
  const adminsSnap = await db.collection("admins").get()

  const adminUids = new Set()
  const adminEmails = new Set()

  for (const d of adminsSnap.docs) {
    const data = d.data() || {}
    const uidFromField = typeof data.uid === "string" ? data.uid : null
    const emailFromField = typeof data.email === "string" ? data.email : null

    // After sync, admins can be stored as admins/{uid}. In that case, doc.id is the uid.
    const uidFromDocId = d.id && !String(d.id).includes("@") && looksLikeFirebaseUid(d.id) ? d.id : null

    if (uidFromField && looksLikeFirebaseUid(uidFromField)) adminUids.add(uidFromField)
    if (uidFromDocId) adminUids.add(uidFromDocId)
    if (emailFromField) adminEmails.add(emailFromField)
  }

  // Also support the allowlist collection used by the app (adminEmails/{normalizedEmail})
  try {
    const adminEmailsSnap = await db.collection("adminEmails").get()
    for (const d of adminEmailsSnap.docs) {
      const data = d.data() || {}
      const emailFromField = typeof data.email === "string" ? data.email : null
      const emailFromDocId = d.id && String(d.id).includes("@") ? d.id : null
      if (emailFromField) adminEmails.add(emailFromField)
      if (emailFromDocId) adminEmails.add(emailFromDocId)
    }
  } catch {
    // ignore if collection doesn't exist
  }

  // Also support admins/allowlist { emails: string[] }
  try {
    const allowlistSnap = await db.collection("admins").doc("allowlist").get()
    const emails = allowlistSnap.data()?.emails
    if (Array.isArray(emails)) {
      for (const e of emails) {
        if (typeof e === "string" && e.trim()) adminEmails.add(e.trim())
      }
    }
  } catch {
    // ignore
  }

  // Resolve emails -> uid via Firebase Auth
  for (const email of adminEmails) {
    try {
      const u = await admin.auth().getUserByEmail(email)
      adminUids.add(u.uid)
    } catch {
      // ignore
    }
  }

  console.log(`Found ${adminUids.size} admin uid(s) via admins/adminEmails collections.`)
  if (adminUids.size) console.log("Admin UID candidates:", Array.from(adminUids))

  let updated = 0
  for (const uid of adminUids) {
    try {
      const u = await admin.auth().getUser(uid)
      const prev = u.customClaims || {}
      if (prev.admin === true) {
        continue
      }
      await admin.auth().setCustomUserClaims(uid, { ...prev, admin: true })
      updated += 1
      console.log(`Set custom claim admin=true for ${uid}`)
    } catch (e) {
      console.log(`Failed to set claim for ${uid}: ${String(e?.message || e)}`)
    }
  }

  console.log(`Updated ${updated} user(s).`)
  console.log("NOTE: users must re-login to refresh their ID token / claims.")
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
