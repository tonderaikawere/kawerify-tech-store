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
    try {
      return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)
    } catch {
      throw new Error("Invalid FIREBASE_SERVICE_ACCOUNT_JSON (must be valid JSON)")
    }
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

function getCatalogPath() {
  const root = process.cwd()
  return path.join(root, "data", "catalog.json")
}

function normalizeCategory(cat) {
  return {
    id: String(cat.id ?? ""),
    name: String(cat.name ?? ""),
    slug: String(cat.slug ?? ""),
    icon: String(cat.icon ?? ""),
    subcategories: Array.isArray(cat.subcategories) ? cat.subcategories.map((s) => String(s)) : [],
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }
}

function normalizeProduct(p) {
  const baseUrl = (process.env.STORE_BASE_URL || "https://store.kawerifytech.com").replace(/\/$/, "")
  const images = Array.isArray(p.images) ? p.images.map((x) => String(x)) : []
  const normalizedImages = images
    .map((u) => (u || "").trim())
    .filter(Boolean)
    .map((u) => {
      if (u.startsWith("http://") || u.startsWith("https://")) return u
      if (u.startsWith("/")) return `${baseUrl}${u}`
      return u
    })

  return {
    id: String(p.id ?? ""),
    name: String(p.name ?? ""),
    description: String(p.description ?? ""),
    price: Number(p.price ?? 0),
    originalPrice: p.originalPrice == null ? null : Number(p.originalPrice),
    category: String(p.category ?? ""),
    subcategory: p.subcategory == null ? null : String(p.subcategory),
    images: normalizedImages,
    rating: p.rating == null ? null : Number(p.rating),
    reviews: p.reviewCount == null ? (p.reviews == null ? null : Number(p.reviews)) : Number(p.reviewCount),
    colors: Array.isArray(p.colors) ? p.colors.map((x) => String(x)) : [],
    sizes: Array.isArray(p.sizes) ? p.sizes.map((x) => String(x)) : [],
    specifications: p.specifications && typeof p.specifications === "object" ? p.specifications : {},
    tags: Array.isArray(p.tags) ? p.tags.map((x) => String(x)) : [],
    inStock: p.inStock == null ? true : Boolean(p.inStock),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }
}

async function main() {
  const serviceAccount = loadServiceAccount()

  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    })
  }

  const db = admin.firestore()

  const catalogPath = getCatalogPath()
  const raw = fs.readFileSync(catalogPath, "utf8")
  const parsed = JSON.parse(raw)

  const categories = Array.isArray(parsed.categories) ? parsed.categories : []
  const products = Array.isArray(parsed.products) ? parsed.products : []

  console.log(`Importing ${categories.length} categories and ${products.length} products...`)

  const chunkSize = 400

  for (let i = 0; i < categories.length; i += chunkSize) {
    const batch = db.batch()
    const slice = categories.slice(i, i + chunkSize)
    for (const cat of slice) {
      const c = normalizeCategory(cat)
      if (!c.slug) continue
      const ref = db.collection("categories").doc(c.slug)
      batch.set(ref, c, { merge: true })
    }
    await batch.commit()
  }

  for (let i = 0; i < products.length; i += chunkSize) {
    const batch = db.batch()
    const slice = products.slice(i, i + chunkSize)
    for (const prod of slice) {
      const p = normalizeProduct(prod)
      if (!p.id) continue
      const ref = db.collection("products").doc(p.id)
      batch.set(ref, p, { merge: true })
    }
    await batch.commit()
  }

  console.log("Import complete.")
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
