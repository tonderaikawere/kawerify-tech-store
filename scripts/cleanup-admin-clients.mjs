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

async function main() {
  const serviceAccount = loadServiceAccount()

  if (!admin.apps.length) {
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) })
  }

  const db = admin.firestore()
  const adminsUidSnap = await db.collection("admins").get()

  const adminUids = new Set()
  for (const d of adminsUidSnap.docs) {
    const id = d.id
    // treat uid docs as those that look like Firebase UIDs (at least 20 chars)
    if (id && id.length >= 20 && id !== "allowlist") {
      adminUids.add(id)
    }
  }

  console.log(`Found ${adminUids.size} potential admin UID doc(s).`)

  let deleted = 0
  for (const uid of adminUids) {
    try {
      const clientRef = db.collection("clients").doc(uid)
      const snap = await clientRef.get()
      if (snap.exists) {
        await clientRef.delete()
        deleted += 1
        console.log(`Deleted clients/${uid} (admin account)`)
      }
    } catch (e) {
      console.log(`Failed to check/delete clients/${uid}: ${String(e?.message || e)}`)
    }
  }

  console.log(`Done. Deleted ${deleted} client doc(s) for admin accounts.`)
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
