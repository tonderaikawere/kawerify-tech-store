import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"

export const metadata = {
  title: "Cookies Policy - Kawerify Tech Store",
  description: "Cookies policy for Kawerify Tech Store.",
}

export default function CookiesPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold text-foreground">Cookies Policy</h1>
            <p className="text-muted-foreground mt-2">Last updated: {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <Card>
            <CardContent className="pt-6 space-y-6 text-sm text-muted-foreground">
              <p>
                This Cookies Policy explains how Kawerify Tech Store uses cookies and similar technologies to provide a
                reliable shopping experience, improve performance, and understand how our site is used.
              </p>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">1. What Are Cookies?</h2>
                <p>
                  Cookies are small text files stored on your device by your browser. Similar technologies (like local
                  storage) may store preferences to improve your experience.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">2. Cookie Categories</h2>
                <div className="space-y-2">
                  <p>
                    <span className="font-semibold text-foreground">Essential:</span> required for core site features and
                    security.
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">Performance/Analytics:</span> helps us understand
                    usage patterns and improve speed and reliability.
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">Preferences:</span> remembers choices such as recent
                    searches or UI preferences to make the experience smoother.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">3. Search History & Local Storage</h2>
                <p>
                  To improve searching, we may store recent search terms locally in your browser. This helps show faster
                  suggestions and your recent searches. You can clear browser storage at any time.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">4. Managing Cookies</h2>
                <p>
                  You can control cookies using browser settings. Disabling cookies or storage may impact features like
                  search suggestions or saved preferences.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">5. Updates to This Policy</h2>
                <p>
                  We may update this Cookies Policy to reflect changes to our technologies or legal requirements.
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
