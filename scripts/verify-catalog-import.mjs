import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import process from "node:process"

import admin from "firebase-admin"

function loadServiceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)
  }

  const candidates = []
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) candidates.push(process.env.GOOGLE_APPLICATION_CREDENTIALS)

  const cwd = process.cwd()
  candidates.push(path.join(cwd, "service-account.json"))
  candidates.push(path.join(cwd, "firebase-service-account.json"))
  candidates.push(cwd)

  const home = os.homedir()
  candidates.push(path.join(home, "Downloads"))
  candidates.push(path.join(home, "Desktop"))

  let credsPath = null
  for (const c of candidates) {
    try {
      if (!c) continue
      if (String(c).toLowerCase().endsWith(".json")) {
        if (fs.existsSync(c)) {
          credsPath = c
          break
        }
        continue
      }
      if (fs.existsSync(c) && fs.statSync(c).isDirectory()) {
        const files = fs.readdirSync(c)
        const match = files.find((f) => /firebase-adminsdk/i.test(f) && /\.json$/i.test(f))
        if (match) {
          credsPath = path.join(c, match)
          break
        }
      }
    } catch {
      // ignore
    }
  }

  if (!credsPath) throw new Error("Missing service account JSON. Set GOOGLE_APPLICATION_CREDENTIALS or place firebase-adminsdk*.json in project/Downloads.")

  const raw = fs.readFileSync(credsPath, "utf8")
  return JSON.parse(raw)
}

function loadCatalog() {
  const p = path.join(process.cwd(), "data", "catalog.json")
  const raw = fs.readFileSync(p, "utf8")
  const parsed = JSON.parse(raw)
  return {
    products: Array.isArray(parsed.products) ? parsed.products : [],
    categories: Array.isArray(parsed.categories) ? parsed.categories : [],
  }
}

async function main() {
  const serviceAccount = loadServiceAccount()

  if (!admin.apps.length) {
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) })
  }

  const { products, categories } = loadCatalog()
  const db = admin.firestore()

  const productsCount = (await db.collection("products").count().get()).data().count
  const categoriesCount = (await db.collection("categories").count().get()).data().count

  console.log(`catalog.json products: ${products.length}`)
  console.log(`firestore products: ${productsCount}`)
  console.log(`catalog.json categories: ${categories.length}`)
  console.log(`firestore categories: ${categoriesCount}`)

  if (productsCount !== products.length || categoriesCount !== categories.length) {
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
