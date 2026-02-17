import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"

export const metadata = {
  title: "Shipping Info - Kawerify Tech Store",
  description: "Shipping information, delivery times, costs, and order tracking.",
}

export default function ShippingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold text-foreground">Shipping Information</h1>
            <p className="text-muted-foreground mt-2">Delivery times, costs, and tracking details.</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardContent className="pt-6 space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-foreground mb-2">Processing Time</h2>
                  <p className="text-sm text-muted-foreground">
                    Orders are typically processed within 1-2 business days. During high demand periods, processing may
                    take slightly longer.
                  </p>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-foreground mb-2">Delivery Time</h2>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>Local delivery: 3-7 business days</p>
                    <p>International delivery: 7-14 business days</p>
                  </div>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-foreground mb-2">Shipping Costs</h2>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>Standard shipping is calculated at checkout based on your location.</p>
                    <p>Free shipping is available for qualifying orders (shown automatically in your cart/checkout).</p>
                  </div>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-foreground mb-2">Tracking Your Order</h2>
                  <p className="text-sm text-muted-foreground">
                    Once your order ships, you’ll receive a confirmation email with tracking details (when available).
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-bold text-foreground mb-2">Need help?</h3>
                  <p className="text-sm text-muted-foreground">
                    If you have questions about shipping, delivery, or tracking, please contact our support team.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-bold text-foreground mb-2">Important Notes</h3>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>Delivery times are estimates and may vary due to carrier delays or customs processing.</p>
                    <p>Please ensure your address and contact details are correct at checkout.</p>
                  </div>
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
