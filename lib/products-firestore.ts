"use client"

import { collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, startAfter } from "firebase/firestore"
import { firestore } from "@/lib/firebase"

export type FirestoreCategory = {
  id: string
  name: string
  slug: string
  icon?: string
  subcategories?: string[]
}

export type FirestoreProduct = {
  id: string
  name: string
  description?: string
  price: number
  originalPrice?: number | null
  category: string
  subcategory?: string | null
  images: string[]
  rating?: number | null
  reviews?: number | null
  colors?: string[]
  sizes?: string[]
  specifications?: Record<string, any>
  tags?: string[]
  inStock?: boolean
  updatedAt?: string
}

export async function listProducts(limitCount = 1000) {
  const q = query(collection(firestore, "products"), orderBy("id", "asc"), limit(limitCount))
  const snap = await getDocs(q)
  return snap.docs.map((d) => d.data() as FirestoreProduct)
}

export async function listAllProducts(pageSize = 500) {
  const all: FirestoreProduct[] = []
  let lastId: string | null = null

  for (;;) {
    const base = [collection(firestore, "products"), orderBy("id", "asc"), limit(pageSize)] as const
    const q = lastId == null ? query(...base) : query(...base, startAfter(lastId))
    const snap = await getDocs(q)
    const batch = snap.docs.map((d) => d.data() as FirestoreProduct)
    all.push(...batch)

    if (snap.empty || snap.size < pageSize) break
    lastId = batch[batch.length - 1]?.id ?? null
    if (!lastId) break
  }

  return all
}

export async function getProduct(productId: string) {
  const snap = await getDoc(doc(firestore, "products", productId))
  if (!snap.exists()) return null
  return snap.data() as FirestoreProduct
}

export async function upsertProduct(product: FirestoreProduct) {
  const ref = doc(firestore, "products", product.id)
  await setDoc(
    ref,
    {
      ...product,
      updatedAt: new Date().toISOString(),
      updatedAtServer: serverTimestamp(),
    },
    { merge: true },
  )
}

export async function removeProduct(productId: string) {
  await deleteDoc(doc(firestore, "products", productId))
}
