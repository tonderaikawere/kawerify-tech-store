import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function DealsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-12 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Deals</h1>
              <p className="text-muted-foreground mt-2">Limited-time offers and featured promotions.</p>
            </div>
            <Button asChild variant="outline" className="bg-transparent">
              <Link href="/search">Browse products</Link>
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Special offers</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Deals will appear here. Check back often for new promotions.
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}
