import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function SupportPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-12 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Support</h1>
              <p className="text-muted-foreground mt-2">We’re here to help with anything technical or anything else.</p>
            </div>
            <Button asChild variant="outline" className="bg-transparent">
              <Link href="/contact">Contact</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Help Center</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Browse quick answers in <Link className="text-primary hover:underline" href="/faq">FAQ</Link>.
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Track an Order</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Use your order ID to check status.
                <div className="mt-3">
                  <Button asChild size="sm" variant="outline" className="bg-transparent">
                    <Link href="/track-order">Track order</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Chat with Admin</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Use realtime chat for support.
                <div className="mt-3">
                  <Button asChild size="sm">
                    <Link href="/chat">Open chat</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Contact details</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-1">
              <div>Email: <a className="text-primary hover:underline" href="mailto:contact@kawerifytech.com">contact@kawerifytech.com</a></div>
              <div>WhatsApp/Call: <a className="text-primary hover:underline" href="tel:+263716264988">+263 71 626 4988</a></div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}
