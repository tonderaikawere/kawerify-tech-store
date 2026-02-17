"use client"

import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore"
import { firestore } from "@/lib/firebase"
import { storeSettings } from "@/lib/store-settings"

export type StorePublicSettings = {
  siteUrl: string
  supportEmail: string
  supportPhone: string
  supportWhatsApp: string
  addressLine: string
  aboutText: string
  social: {
    facebook: string
    twitter: string
    instagram: string
    linkedin: string
  }
  paymentDetails: {
    bank: string
    ecocash: string
    mukuru: string
    innbucks: string
  }
}

const defaultSettings: StorePublicSettings = {
  siteUrl: storeSettings.siteUrl,
  supportEmail: storeSettings.supportEmail,
  supportPhone: storeSettings.supportPhone,
  supportWhatsApp: storeSettings.supportWhatsApp,
  addressLine: "Grampsway, Bulawayo, Zimbabwe",
  aboutText:
    "Kawerify Tech Store brings you quality products backed by secure payments, fast shipping, and responsive support. Shop with confidence and get notified about price updates and new arrivals.",
  social: {
    facebook: "https://facebook.com",
    twitter: "https://twitter.com",
    instagram: "https://instagram.com",
    linkedin: "https://linkedin.com",
  },
  paymentDetails: {
    bank: storeSettings.bankPaymentDetails,
    ecocash: storeSettings.ecocashPaymentDetails,
    mukuru: storeSettings.mukuruPaymentDetails,
    innbucks: storeSettings.innbucksPaymentDetails,
  },
}

export async function getStoreSettings(): Promise<StorePublicSettings> {
  const ref = doc(firestore, "settings", "store")
  const snap = await getDoc(ref)
  if (!snap.exists()) return defaultSettings

  const data = snap.data() as any
  return {
    ...defaultSettings,
    ...data,
    social: { ...defaultSettings.social, ...(data?.social || {}) },
    paymentDetails: { ...defaultSettings.paymentDetails, ...(data?.paymentDetails || {}) },
  }
}

export async function upsertStoreSettings(next: Partial<StorePublicSettings>) {
  const ref = doc(firestore, "settings", "store")
  await setDoc(
    ref,
    {
      ...next,
      updatedAt: new Date().toISOString(),
      updatedAtServer: serverTimestamp(),
    },
    { merge: true },
  )
}
