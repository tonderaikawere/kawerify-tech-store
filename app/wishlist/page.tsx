"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Heart } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { ProductCard } from "@/components/product-card"
import { allProducts } from "@/lib/products-data"
import { useToast } from "@/hooks/use-toast"

export default function WishlistPage() {
  const { toast } = useToast()
  const [ids, setIds] = useState<string[]>([])

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("kt_wishlist")
      const parsed = raw ? (JSON.parse(raw) as unknown) : []
      const nextIds = Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : []
      setIds(nextIds)
    } catch {
      setIds([])
    }
  }, [])

  const products = useMemo(() => {
    if (ids.length === 0) return []
    const idSet = new Set(ids)
    return allProducts.filter((p) => idSet.has(p.id))
  }, [ids])

  const clearWishlist = () => {
    try {
      window.localStorage.setItem("kt_wishlist", JSON.stringify([]))
      setIds([])
      toast({ title: "Wishlist cleared", description: "Your wishlist has been cleared." })
    } catch {
      toast({ title: "Failed", description: "Couldn't clear wishlist." })
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-8">
            <div className="flex items-center gap-3">
              <Heart className="h-7 w-7 text-primary" />
              <h1 className="text-4xl font-bold text-foreground">Wishlist</h1>
            </div>
            <p className="text-muted-foreground mt-2">Saved items on this device.</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          {products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-6">Your wishlist is empty.</p>
              <Button asChild size="lg">
                <Link href="/">Continue Shopping</Link>
              </Button>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between gap-4 mb-6">
                <p className="text-sm text-muted-foreground">{products.length} item(s)</p>
                <Button variant="outline" className="bg-transparent" onClick={clearWishlist}>
                  Clear Wishlist
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
