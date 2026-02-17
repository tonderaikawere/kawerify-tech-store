"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, TrendingUp, Star } from "lucide-react"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { listProductsForStorefront } from "@/lib/storefront-firestore"
import { getFeaturedProducts, getTrendingProducts } from "@/lib/products-data"
import type { Product } from "@/lib/types"

export function HomeClient() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>(() => getFeaturedProducts())
  const [trendingProducts, setTrendingProducts] = useState<Product[]>(() => getTrendingProducts())

  useEffect(() => {
    let active = true

    ;(async () => {
      try {
        const all = await listProductsForStorefront(48)
        if (!active) return
        if (all && all.length > 0) {
          setFeaturedProducts(all.slice(0, 8))
          setTrendingProducts(all.slice(8, 16))
        }
      } catch {
        // keep local fallback
      }
    })()

    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <section className="bg-muted/50 py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <Star className="h-6 w-6 text-accent fill-accent" />
              <h2 className="text-3xl font-bold text-foreground">Featured Products</h2>
            </div>
            <Button variant="ghost" asChild>
              <Link href="/category/clothing">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-12 md:py-16">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-primary" />
            <h2 className="text-3xl font-bold text-foreground">Trending Now</h2>
          </div>
          <Button variant="ghost" asChild>
            <Link href="/category/gadgets">
              View All <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  )
}
