"use client"

import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, where } from "firebase/firestore"
import { firestore } from "@/lib/firebase"
import type { Order } from "@/lib/order"

export type FirestoreOrder = Order & {
  userId: string
  createdAtServer?: unknown
  updatedAtServer?: unknown
}

export async function createOrderInFirestore(order: Order, userId: string) {
  const ref = doc(firestore, "orders", order.id)
  const payload: FirestoreOrder = {
    ...order,
    userId,
    createdAtServer: serverTimestamp(),
    updatedAtServer: serverTimestamp(),
  }

  await setDoc(ref, payload, { merge: true })
  return order.id
}

export async function getOrderFromFirestore(orderId: string) {
  const ref = doc(firestore, "orders", orderId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return snap.data() as FirestoreOrder
}

export async function updateOrderAdminFields(orderId: string, fields: Record<string, unknown>) {
  const ref = doc(firestore, "orders", orderId)
  await setDoc(
    ref,
    {
      ...fields,
      updatedAtServer: serverTimestamp(),
    },
    { merge: true },
  )
}

export async function listOrdersForUser(userId: string) {
  const q = query(collection(firestore, "orders"), where("userId", "==", userId))
  const snap = await getDocs(q)
  const list = snap.docs.map((d) => d.data() as FirestoreOrder)

  // Sort client-side to avoid index requirements.
  return list.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")))
}
