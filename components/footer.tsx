"use client"

import Link from "next/link"
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from "lucide-react"
import { categories } from "@/lib/products-data"
import { NewsletterSignup } from "@/components/newsletter-signup"
import { useEffect, useState } from "react"
import type { StorePublicSettings } from "@/lib/settings-firestore"
import { getStoreSettings } from "@/lib/settings-firestore"

export function Footer() {
  const [settings, setSettings] = useState<StorePublicSettings | null>(null)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const s = await getStoreSettings()
        if (active) setSettings(s)
      } catch {
        if (active) setSettings(null)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  return (
    <footer className="bg-muted border-t border-border mt-auto">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* About */}
        <div className="space-y-3 border-b border-border pb-8">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {settings?.aboutText ||
              "Kawerify Tech Store brings you quality products backed by secure payments, fast shipping, and responsive support. Shop with confidence and get notified about price updates and new arrivals."}
          </p>
          <NewsletterSignup />
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-8 py-10">
          <div>
            <h3 className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wide">Shop & Learn</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/deals" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Deals
                </Link>
              </li>
              <li>
                <Link href="/categories" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/brands" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Brands
                </Link>
              </li>
              {categories.slice(0, 7).map((category) => (
                <li key={category.id}>
                  <Link href={`/category/${category.slug}`} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {category.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/search" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Search
                </Link>
              </li>
              <li>
                <Link href="/compare" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Compare
                </Link>
              </li>
              <li>
                <Link href="/cart" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Cart
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Wishlist
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wide">Customer Care</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/support" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Support
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Shipping
                </Link>
              </li>
              <li>
                <Link href="/returns" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Returns & Refunds
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/order-confirmation" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Order Confirmation
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wide">About</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  About Kawerify Tech
                </Link>
              </li>
              <li>
                <a
                  href="https://kawerifytech.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  KawerifyTech.com
                </a>
              </li>
              <li>
                <Link href="/sitemap" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Sitemap
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wide">Policies</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/legal" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Legal & Policies
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Terms
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Cookies
                </Link>
              </li>
              <li>
                <Link href="/payments" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Payments
                </Link>
              </li>
              <li>
                <Link href="/security" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Security
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wide">More</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/warranty" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Warranty
                </Link>
              </li>
              <li>
                <Link href="/accessibility" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Accessibility
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Disclaimer
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${settings?.supportEmail || "contact@kawerifytech.com"}`}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {settings?.supportEmail || "contact@kawerifytech.com"}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${settings?.supportPhone || "+263716264988"}`}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {settings?.supportPhone || "+263 71 626 4988"}
                </a>
              </li>
              <li className="text-sm text-muted-foreground">{settings?.addressLine || "Grampsway, Bulawayo, Zimbabwe"}</li>
            </ul>
          </div>
        </div>

        {/* Contact Info */}
        <div className="border-t border-border pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>Zimbabwe</span>
              </div>
              <p className="text-xs text-muted-foreground">
                &copy; {new Date().getFullYear()} Kawerify Tech. All rights reserved.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Link href="/privacy" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                Privacy
              </Link>
              <Link href="/terms" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                Terms
              </Link>
              <Link href="/cookies" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                Cookies
              </Link>
              <Link href="/legal" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                Legal
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <a
                href={settings?.social?.facebook || "https://facebook.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href={settings?.social?.twitter || "https://twitter.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a
                href={settings?.social?.instagram || "https://instagram.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={settings?.social?.linkedin || "https://linkedin.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${settings?.supportEmail || "contact@kawerifytech.com"}`}
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href={`tel:${settings?.supportPhone || "+263716264988"}`}
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Phone className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
