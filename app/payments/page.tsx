import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"

export const metadata = {
  title: "Payments Policy - Kawerify Tech Store",
  description: "Accepted payment methods, billing, pricing, and payment security information.",
}

export default function PaymentsPolicyPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold text-foreground">Payments Policy</h1>
            <p className="text-muted-foreground mt-2">
              Learn about accepted payment methods, billing, and how we protect your payment information.
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <Card>
            <CardContent className="pt-6 space-y-6 text-sm text-muted-foreground">
              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">Accepted Payment Methods</h2>
                <p>
                  We accept common payment methods shown at checkout. Availability may vary by location and order type.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">Pricing & Currency</h2>
                <p>
                  Prices are displayed on the website and may be subject to taxes and shipping fees calculated at
                  checkout. Promotional pricing may be time-limited.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">Billing Information</h2>
                <p>
                  Please ensure billing details are accurate. Orders may be delayed or cancelled if billing verification
                  fails.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">Chargebacks & Disputes</h2>
                <p>
                  If you believe a charge is incorrect, contact us first so we can help resolve the issue. Unresolved
                  disputes may be handled through your bank or payment provider.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">Payment Security</h2>
                <p>
                  We use reasonable safeguards designed to protect payment information. Never share sensitive credentials
                  via email or messaging.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  )
}
