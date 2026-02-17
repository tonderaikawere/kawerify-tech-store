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

function normalizeImageUrl(url, baseUrl) {
  if (typeof url !== "string") return null
  const u = url.trim()
  if (!u) return null
  if (u.startsWith("http://") || u.startsWith("https://")) return u
  if (u.startsWith("/")) return `${baseUrl}${u}`
  return u
}

async function main() {
  const baseUrl = (process.env.STORE_BASE_URL || "https://store.kawerifytech.com").replace(/\/$/, "")
  const write = process.env.FIX_PRODUCT_IMAGES === "1"

  const serviceAccount = loadServiceAccount()
  if (!admin.apps.length) {
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) })
  }

  const db = admin.firestore()
  const snap = await db.collection("products").get()

  let scanned = 0
  let changed = 0

  const chunkSize = 400
  let batch = db.batch()
  let batchCount = 0

  for (const d of snap.docs) {
    scanned += 1
    const data = d.data() || {}

    const rawImages = Array.isArray(data.images) ? data.images : []
    const normalized = rawImages.map((u) => normalizeImageUrl(u, baseUrl)).filter(Boolean)

    const sameLen = normalized.length === rawImages.length
    const sameAll = sameLen && normalized.every((u, i) => String(u) === String(rawImages[i] ?? ""))

    if (!sameAll) {
      changed += 1
      console.log(`Would update products/${d.id}: ${rawImages.length} -> ${normalized.length}`)

      if (write) {
        batch.set(
          d.ref,
          {
            images: normalized,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          },
          { merge: true },
        )
        batchCount += 1

        if (batchCount >= chunkSize) {
          await batch.commit()
          batch = db.batch()
          batchCount = 0
        }
      }
    }
  }

  if (write && batchCount > 0) {
    await batch.commit()
  }

  console.log(`Scanned: ${scanned}`)
  console.log(`Needs change: ${changed}`)
  console.log(`Mode: ${write ? "FIX_PRODUCT_IMAGES=1 (writes enabled)" : "dry-run (no writes)"}`)
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
