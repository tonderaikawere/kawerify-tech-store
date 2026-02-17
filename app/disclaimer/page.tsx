import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"

export const metadata = {
  title: "Disclaimer - Kawerify Tech Store",
  description: "General disclaimers regarding product information and website usage.",
}

export default function DisclaimerPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold text-foreground">Disclaimer</h1>
            <p className="text-muted-foreground mt-2">Important notices about information on this website.</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <Card>
            <CardContent className="pt-6 space-y-6 text-sm text-muted-foreground">
              <p>
                The content on this website is provided for general informational purposes. We strive for accuracy but do
                not guarantee that all information is complete, current, or error-free.
              </p>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">Product Information</h2>
                <p>
                  Product images and descriptions are illustrative. Actual products may vary slightly due to updates,
                  availability, and differences in display settings.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">External Links</h2>
                <p>
                  We may link to third-party websites. We are not responsible for their content, policies, or practices.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">Limitation</h2>
                <p>
                  To the extent permitted by law, we are not liable for any loss arising from your use of this website.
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
