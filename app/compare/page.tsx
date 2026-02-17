import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function ComparePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-12 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Compare</h1>
              <p className="text-muted-foreground mt-2">Compare products side-by-side.</p>
            </div>
            <Button asChild variant="outline" className="bg-transparent">
              <Link href="/search">Find products</Link>
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Comparison list</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Comparison is not configured yet. Use search to browse products.
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}
