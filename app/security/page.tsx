import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"

export const metadata = {
  title: "Security - Kawerify Tech Store",
  description: "Security practices and tips to keep your account and payments safe.",
}

export default function SecurityPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold text-foreground">Security</h1>
            <p className="text-muted-foreground mt-2">How we help protect your data—and how you can stay safe.</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <Card>
            <CardContent className="pt-6 space-y-6 text-sm text-muted-foreground">
              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">Our Security Practices</h2>
                <p>
                  We use reasonable technical and organizational measures to protect your information from unauthorized
                  access, loss, misuse, or alteration.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">Fraud Prevention</h2>
                <p>
                  Orders may be reviewed to detect fraud or suspicious activity. We may request additional verification
                  for certain purchases.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">Safe Shopping Tips</h2>
                <div className="space-y-2">
                  <p>Use strong, unique passwords.</p>
                  <p>Don’t share payment details via email or SMS.</p>
                  <p>Verify you are on the correct website domain before entering sensitive information.</p>
                  <p>Contact us immediately if you suspect suspicious activity.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  )
}
