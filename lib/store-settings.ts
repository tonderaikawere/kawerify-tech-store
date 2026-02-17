export const storeSettings = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://store.kawerifytech.com",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "contact@kawerifytech.com",
  supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "+263716264988",
  supportWhatsApp: process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "+263716264988",
  bankPaymentDetails: process.env.NEXT_PUBLIC_BANK_PAYMENT_DETAILS || "",
  ecocashPaymentDetails: process.env.NEXT_PUBLIC_ECOCASH_PAYMENT_DETAILS || "",
  mukuruPaymentDetails: process.env.NEXT_PUBLIC_MUKURU_PAYMENT_DETAILS || "",
  innbucksPaymentDetails: process.env.NEXT_PUBLIC_INNBUCKS_PAYMENT_DETAILS || "",
} as const

export function getWhatsAppLink(message: string) {
  const number = storeSettings.supportWhatsApp.replace(/\D/g, "")
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export function getMailtoLink(subject: string, body: string) {
  return `mailto:${storeSettings.supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
