import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"

export const metadata = {
  title: "Returns & Refunds - Kawerify Tech Store",
  description: "Return and refund policy information for orders placed on Kawerify Tech Store.",
}

export default function ReturnsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold text-foreground">Returns & Refunds</h1>
            <p className="text-muted-foreground mt-2">Our policy for returns, exchanges, and refunds.</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardContent className="pt-6 space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-foreground mb-2">Return Window</h2>
                  <p className="text-sm text-muted-foreground">
                    Most items are eligible for return within 30 days of delivery. Items must be unused and in their
                    original packaging.
                  </p>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-foreground mb-2">Non-Returnable Items</h2>
                  <p className="text-sm text-muted-foreground">
                    Certain products may not be returnable due to hygiene, personalization, or other restrictions. If an
                    item is non-returnable, it will be indicated on the product page.
                  </p>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-foreground mb-2">How to Start a Return</h2>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>1. Contact our support team with your order number and item details.</p>
                    <p>2. We’ll provide return instructions and the return address (if applicable).</p>
                    <p>3. Once received and inspected, we’ll process your refund or exchange.</p>
                  </div>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-foreground mb-2">Refunds</h2>
                  <p className="text-sm text-muted-foreground">
                    Approved refunds are issued back to your original payment method. Processing times may vary depending
                    on your bank/payment provider.
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-bold text-foreground mb-2">Questions?</h3>
                  <p className="text-sm text-muted-foreground">
                    If you need help with a return or refund, contact support and we’ll assist you.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-bold text-foreground mb-2">Shipping Fees</h3>
                  <p className="text-sm text-muted-foreground">
                    Shipping fees are non-refundable unless the return is due to an error on our side.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
