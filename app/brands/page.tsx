import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const brands = ["Apple", "Samsung", "HP", "Dell", "Lenovo", "Sony", "Logitech", "Canon"]

export default function BrandsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-12 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Brands</h1>
              <p className="text-muted-foreground mt-2">Shop by brand.</p>
            </div>
            <Button asChild variant="outline" className="bg-transparent">
              <Link href="/search">Search products</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {brands.map((b) => (
              <Card key={b}>
                <CardHeader>
                  <CardTitle className="text-base">{b}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  <Link href={`/search?q=${encodeURIComponent(b)}`} className="text-primary hover:underline">
                    View products
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
