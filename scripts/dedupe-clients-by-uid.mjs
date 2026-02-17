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
  const write = process.env.DEDUPE_CLIENTS_DELETE === "1"

  const serviceAccount = loadServiceAccount()
  if (!admin.apps.length) {
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) })
  }

  const db = admin.firestore()
  const snap = await db.collection("clients").get()

  const byUid = new Map()
  for (const d of snap.docs) {
    const data = d.data() || {}
    const uid = typeof data.uid === "string" ? data.uid : null
    if (!uid) continue

    if (!byUid.has(uid)) byUid.set(uid, [])
    byUid.get(uid).push({ id: d.id, ref: d.ref, data })
  }

  let scanned = 0
  let duplicates = 0
  let merged = 0
  let deleted = 0

  for (const [uid, docs] of byUid.entries()) {
    scanned += docs.length

    // If the canonical doc doesn't exist, we'll create/merge into it.
    const canonicalRef = db.collection("clients").doc(uid)

    // prefer doc with id==uid if present
    const canonicalDoc = docs.find((x) => x.id === uid) || null
    const others = docs.filter((x) => x.id !== uid)

    if (others.length === 0) continue

    duplicates += others.length

    const payload = {}
    // merge fields from duplicates (last one wins)
    for (const o of others) {
      Object.assign(payload, o.data)
    }

    // also keep canonical data
    if (canonicalDoc) {
      Object.assign(payload, canonicalDoc.data)
    }

    // always enforce uid field
    payload.uid = uid
    payload.updatedAtServer = admin.firestore.FieldValue.serverTimestamp()

    console.log(`UID ${uid}: merging ${others.length} duplicate doc(s) into clients/${uid}`)

    await canonicalRef.set(payload, { merge: true })
    merged += 1

    if (write) {
      for (const o of others) {
        try {
          await o.ref.delete()
          deleted += 1
          console.log(`Deleted duplicate clients/${o.id} (uid=${uid})`)
        } catch (e) {
          console.log(`Failed to delete clients/${o.id}: ${String(e?.message || e)}`)
        }
      }
    }
  }

  console.log(`Scanned client docs with uid field: ${scanned}`)
  console.log(`Duplicate docs detected: ${duplicates}`)
  console.log(`Canonical docs merged/updated: ${merged}`)
  console.log(`Deleted duplicates: ${write ? deleted : 0}`)
  console.log(`Mode: ${write ? "DEDUPE_CLIENTS_DELETE=1 (deletes enabled)" : "dry-run (no deletes)"}`)
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
