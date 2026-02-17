import type React from "react"
import type { Metadata } from "next"
import { Poppins } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { CartProvider } from "@/lib/cart-context"
import { Toaster } from "@/components/toaster"
import { AuthProvider } from "@/lib/auth-context"
import { ThemeProvider } from "@/components/theme-provider"
import { ChatWidget } from "@/components/chat-widget"
import "./globals.css"

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
})

export const metadata: Metadata = {
  title: "Kawerify Tech Store - Quality Products at Great Prices",
  description:
    "Shop the latest in clothing, jewelry, gadgets, toys, electronics and home goods. Discover over 1000+ products with fast shipping.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://kawerifytech.com"),
  alternates: {
    canonical: "/",
  },
  keywords: [
    "Kawerify Tech",
    "Kawerify Tech Store",
    "Zimbabwe online store",
    "Zim store",
    "clothing",
    "men clothing",
    "women clothing",
    "kids clothing",
    "shoes",
    "jewelry",
    "gadgets",
    "toys",
    "electronics",
    "home and living",
    "books",
  ],
  openGraph: {
    type: "website",
    url: "/",
    title: "Kawerify Tech Store",
    description:
      "Shop clothing, jewelry, gadgets, toys and more from Kawerify Tech. Secure payments, fast shipping, and great prices.",
    siteName: "Kawerify Tech Store",
    images: [{ url: "/meta.svg" }],
  },
  twitter: {
    card: "summary",
    title: "Kawerify Tech Store",
    description:
      "Shop clothing, jewelry, gadgets, toys and more from Kawerify Tech. Secure payments, fast shipping, and great prices.",
    images: ["/meta.svg"],
  },
  icons: {
    icon: [{ url: "/meta.svg", type: "image/svg+xml" }],
    shortcut: [{ url: "/meta.svg", type: "image/svg+xml" }],
    apple: [{ url: "/meta.svg", type: "image/svg+xml" }],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={poppins.className} suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <AuthProvider>
            <CartProvider>
              {children}
              <ChatWidget />
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
        <Toaster />
        <Analytics />
      </body>
    </html>
  )
}
