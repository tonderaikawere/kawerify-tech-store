import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"

export const metadata = {
  title: "FAQ - Kawerify Tech Store",
  description: "Frequently asked questions about orders, shipping, returns, and payments.",
}

export default function FaqPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold text-foreground">Frequently Asked Questions</h1>
            <p className="text-muted-foreground mt-2">Quick answers to common questions.</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardContent className="pt-6">
                <h2 className="font-bold text-foreground mb-2">What are your shipping times?</h2>
                <p className="text-sm text-muted-foreground">
                  Orders typically arrive within 3-7 business days. International orders may take 7-14 days.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="font-bold text-foreground mb-2">Do you offer international shipping?</h2>
                <p className="text-sm text-muted-foreground">
                  Yes! We ship to most countries worldwide. Shipping costs are calculated at checkout.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="font-bold text-foreground mb-2">What is your return policy?</h2>
                <p className="text-sm text-muted-foreground">
                  We offer a 30-day return policy for most items. Products must be unused and in original packaging.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="font-bold text-foreground mb-2">How can I track my order?</h2>
                <p className="text-sm text-muted-foreground">
                  You’ll receive a tracking number via email once your order ships (when available).
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="font-bold text-foreground mb-2">Which payment methods do you accept?</h2>
                <p className="text-sm text-muted-foreground">
                  We accept major payment methods shown at checkout, including popular card options.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="font-bold text-foreground mb-2">How do I contact support?</h2>
                <p className="text-sm text-muted-foreground">
                  Visit our Contact page and send us a message—we typically respond within 24 hours on business days.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
