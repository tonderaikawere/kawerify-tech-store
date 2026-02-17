import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"

export const metadata = {
  title: "Legal - Kawerify Tech Store",
  description: "Important legal information, policies, and terms for Kawerify Tech Store.",
}

export default function LegalPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold text-foreground">Legal & Policies</h1>
            <p className="text-muted-foreground mt-2">Review our policies to shop with confidence.</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto mb-10 text-sm text-muted-foreground space-y-4">
            <p>
              At Kawerify Tech Store, we are committed to transparency, customer trust, and clear communication.
              This page provides access to the policies and legal information that govern how our store works, how we
              handle data, and what you can expect when shopping with us.
            </p>
            <p>
              If you have questions that aren’t answered here, please contact us via the Contact page and we’ll assist
              you as quickly as possible.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="pt-6">
                <h2 className="text-xl font-bold text-foreground mb-2">Terms & Conditions</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  The rules that govern the use of our website and the purchase of products.
                </p>
                <Link href="/terms" className="text-sm font-semibold text-primary hover:underline">
                  Read Terms & Conditions
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="text-xl font-bold text-foreground mb-2">Privacy Policy</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  How we collect, use, and protect your personal information.
                </p>
                <Link href="/privacy" className="text-sm font-semibold text-primary hover:underline">
                  Read Privacy Policy
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="text-xl font-bold text-foreground mb-2">Cookies Policy</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Information about cookies and similar technologies used on this site.
                </p>
                <Link href="/cookies" className="text-sm font-semibold text-primary hover:underline">
                  Read Cookies Policy
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="text-xl font-bold text-foreground mb-2">Shipping & Returns</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Details about delivery timelines, shipping fees, returns, and refunds.
                </p>
                <div className="flex flex-col gap-2">
                  <Link href="/shipping" className="text-sm font-semibold text-primary hover:underline">
                    Shipping Information
                  </Link>
                  <Link href="/returns" className="text-sm font-semibold text-primary hover:underline">
                    Returns & Refunds
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="text-xl font-bold text-foreground mb-2">Payments Policy</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Accepted payment methods, billing requirements, pricing, and dispute handling.
                </p>
                <Link href="/payments" className="text-sm font-semibold text-primary hover:underline">
                  Read Payments Policy
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="text-xl font-bold text-foreground mb-2">Security</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Learn how we protect customers and tips to avoid fraud.
                </p>
                <Link href="/security" className="text-sm font-semibold text-primary hover:underline">
                  Security Information
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="text-xl font-bold text-foreground mb-2">Warranty Policy</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Warranty coverage and how to request support where applicable.
                </p>
                <Link href="/warranty" className="text-sm font-semibold text-primary hover:underline">
                  Read Warranty Policy
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="text-xl font-bold text-foreground mb-2">Accessibility</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Our commitment to inclusive access and how to get help.
                </p>
                <Link href="/accessibility" className="text-sm font-semibold text-primary hover:underline">
                  Read Accessibility Statement
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="text-xl font-bold text-foreground mb-2">Disclaimer</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Important notes about site information and external links.
                </p>
                <Link href="/disclaimer" className="text-sm font-semibold text-primary hover:underline">
                  Read Disclaimer
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="text-xl font-bold text-foreground mb-2">Sitemap</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  A quick list of key pages and categories available on our store.
                </p>
                <Link href="/sitemap" className="text-sm font-semibold text-primary hover:underline">
                  View Sitemap
                </Link>
              </CardContent>
            </Card>
          </div>

          <div className="mt-10 text-sm text-muted-foreground max-w-4xl mx-auto">
            <p>
              If you have any questions about these policies, please contact us via the Contact page.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
