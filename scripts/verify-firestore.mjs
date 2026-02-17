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

      if (c.toLowerCase().endsWith(".json")) {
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
  if (!credsPath) throw new Error("Missing Firebase Admin SDK service account JSON. Set GOOGLE_APPLICATION_CREDENTIALS or place firebase-adminsdk-*.json in your Downloads folder.")

  if (!fs.existsSync(credsPath)) {
    throw new Error(`Service account JSON not found at: ${credsPath}`)
  }

  const raw = fs.readFileSync(credsPath, "utf8")
  return JSON.parse(raw)
}

async function main() {
  const serviceAccount = loadServiceAccount()

  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    })
  }

  const db = admin.firestore()
  const collections = ["products", "categories", "orders", "clients"]

  for (const c of collections) {
    const snap = await db.collection(c).count().get()
    console.log(`${c}: ${snap.data().count}`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
