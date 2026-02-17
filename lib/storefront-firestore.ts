"use client"

import { collection, getDocs, limit, query, where } from "firebase/firestore"
import { firestore } from "@/lib/firebase"
import type { Product } from "@/lib/types"

export async function listProductsForStorefront(limitCount = 100): Promise<Product[]> {
  const q = query(collection(firestore, "products"), limit(limitCount))
  const snap = await getDocs(q)
  return snap.docs.map((d) => d.data() as Product)
}

export async function listProductsByCategoryForStorefront(categoryName: string, limitCount = 200): Promise<Product[]> {
  const q = query(collection(firestore, "products"), where("category", "==", categoryName), limit(limitCount))
  const snap = await getDocs(q)
  return snap.docs.map((d) => d.data() as Product)
}
