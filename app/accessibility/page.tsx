import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"

export const metadata = {
  title: "Accessibility - Kawerify Tech Store",
  description: "Accessibility statement and how we support inclusive access to our store.",
}

export default function AccessibilityPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold text-foreground">Accessibility Statement</h1>
            <p className="text-muted-foreground mt-2">We are committed to making our store accessible to everyone.</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <Card>
            <CardContent className="pt-6 space-y-6 text-sm text-muted-foreground">
              <p>
                We aim to provide an inclusive experience for all users. If you encounter accessibility barriers, please
                contact us and we will work to address the issue.
              </p>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">Ongoing Improvements</h2>
                <p>
                  We continuously improve usability, readability, keyboard navigation, and compatibility with assistive
                  technologies.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">Contact for Accessibility Support</h2>
                <p>
                  Please use our Contact page to report issues or request assistance.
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
