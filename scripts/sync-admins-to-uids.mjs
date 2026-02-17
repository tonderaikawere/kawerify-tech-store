import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import process from "node:process"

import admin from "firebase-admin"

function findServiceAccountJsonPath() {
  const candidates = []

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    candidates.push(process.env.GOOGLE_APPLICATION_CREDENTIALS)
  }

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
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)
  }

  const credsPath = findServiceAccountJsonPath()
  if (!credsPath) {
    throw new Error(
      "Missing service account credentials. Set FIREBASE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS, or place your firebase-adminsdk*.json in the project folder / Downloads.",
    )
  }

  const raw = fs.readFileSync(credsPath, "utf8")
  return JSON.parse(raw)
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase()
}

async function main() {
  const serviceAccount = loadServiceAccount()

  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    })
  }

  const db = admin.firestore()

  // Your current structure: admins collection has documents with fields like { email, name, ... }
  // This script creates/updates admins/{uid} documents so Firestore rules can use UID-based checks.
  const adminsSnap = await db.collection("admins").get()
  const docs = adminsSnap.docs

  console.log(`Found ${docs.length} docs in admins collection.`)

  const byEmail = new Map()
  for (const d of docs) {
    const data = d.data() || {}
    const email = normalizeEmail(data.email)
    if (!email) continue
    const arr = byEmail.get(email) || []
    arr.push(d)
    byEmail.set(email, arr)
  }

  const duplicates = []
  for (const [email, arr] of byEmail.entries()) {
    if (arr.length > 1) {
      duplicates.push({ email, ids: arr.map((x) => x.id) })
    }
  }

  if (duplicates.length) {
    console.log(`Found ${duplicates.length} duplicate admin email(s):`)
    for (const d of duplicates) {
      console.log(`- ${d.email}: ${d.ids.join(", ")}`)
    }
  }

  const errors = []
  let created = 0

  const dedupe = process.env.SYNC_ADMINS_DEDUPE === "1"

  for (const [email, arr] of byEmail.entries()) {
    const d = arr[0]
    const data = d.data() || {}

    try {
      const userRecord = await admin.auth().getUserByEmail(email)
      const uid = userRecord.uid

      await db
        .collection("admins")
        .doc(uid)
        .set(
          {
            uid,
            email,
            sourceDocId: d.id,
            syncedAt: admin.firestore.FieldValue.serverTimestamp(),
          },
          { merge: true },
        )

      created += 1

      if (dedupe && arr.length > 1) {
        for (const extra of arr.slice(1)) {
          try {
            await db.collection("admins").doc(extra.id).delete()
            console.log(`Deleted duplicate admin doc ${extra.id} for ${email}`)
          } catch (e) {
            errors.push({ email, error: `Failed to delete duplicate ${extra.id}: ${String(e?.message || e)}` })
          }
        }
      }
    } catch (e) {
      errors.push({ email, error: String(e?.message || e) })
    }
  }

  console.log(`Synced ${created} admins into admins/{uid}.`)

  if (errors.length) {
    console.log("Some admins could not be synced:")
    for (const err of errors.slice(0, 20)) {
      console.log(`- ${err.email}: ${err.error}`)
    }
    if (errors.length > 20) {
      console.log(`...and ${errors.length - 20} more.`)
    }
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
