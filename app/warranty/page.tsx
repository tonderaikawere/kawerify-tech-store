import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"

export const metadata = {
  title: "Warranty Policy - Kawerify Tech Store",
  description: "Warranty coverage, exclusions, and how to request warranty support.",
}

export default function WarrantyPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold text-foreground">Warranty Policy</h1>
            <p className="text-muted-foreground mt-2">Coverage details, exclusions, and how to request support.</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <Card>
            <CardContent className="pt-6 space-y-6 text-sm text-muted-foreground">
              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">Warranty Coverage</h2>
                <p>
                  Warranty coverage may vary by product category and manufacturer. Where applicable, the warranty covers
                  defects in materials and workmanship under normal use.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">What’s Not Covered</h2>
                <p>
                  Normal wear and tear, accidental damage, misuse, unauthorized repairs, and damage caused by improper
                  care are generally excluded.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">How to Request Warranty Support</h2>
                <div className="space-y-2">
                  <p>1. Contact support with your order number and a description of the issue.</p>
                  <p>2. Provide photos/videos if requested for verification.</p>
                  <p>3. We’ll advise the next steps (repair, replacement, or other resolution).</p>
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
