import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"
import { categories } from "@/lib/products-data"

export const metadata = {
  title: "Sitemap - Kawerify Tech Store",
  description: "Browse a list of important pages and categories available on Kawerify Tech Store.",
}

export default function SitemapPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold text-foreground">Sitemap</h1>
            <p className="text-muted-foreground mt-2">Quick navigation to key pages and product categories.</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12 space-y-6">
          <Card>
            <CardContent className="pt-6">
              <h2 className="text-xl font-bold text-foreground mb-4">Main Pages</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                <Link href="/" className="text-primary hover:underline">Home</Link>
                <Link href="/cart" className="text-primary hover:underline">Cart</Link>
                <Link href="/contact" className="text-primary hover:underline">Contact</Link>
                <Link href="/about" className="text-primary hover:underline">About</Link>
                <Link href="/shipping" className="text-primary hover:underline">Shipping</Link>
                <Link href="/returns" className="text-primary hover:underline">Returns</Link>
                <Link href="/faq" className="text-primary hover:underline">FAQ</Link>
                <Link href="/legal" className="text-primary hover:underline">Legal Hub</Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <h2 className="text-xl font-bold text-foreground mb-4">Categories</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 text-sm">
                {categories.map((c) => (
                  <Link key={c.id} href={`/category/${c.slug}`} className="text-primary hover:underline">
                    {c.name}
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <h2 className="text-xl font-bold text-foreground mb-4">Policies</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                <Link href="/terms" className="text-primary hover:underline">Terms & Conditions</Link>
                <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
                <Link href="/cookies" className="text-primary hover:underline">Cookies Policy</Link>
                <Link href="/payments" className="text-primary hover:underline">Payments Policy</Link>
                <Link href="/security" className="text-primary hover:underline">Security</Link>
                <Link href="/warranty" className="text-primary hover:underline">Warranty Policy</Link>
                <Link href="/accessibility" className="text-primary hover:underline">Accessibility</Link>
                <Link href="/disclaimer" className="text-primary hover:underline">Disclaimer</Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  )
}
