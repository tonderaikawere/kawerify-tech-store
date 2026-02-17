"use client"

import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductCard } from "@/components/product-card"
import { searchProducts } from "@/lib/products-data"
import type { Product } from "@/lib/types"
import { listProductsForStorefront } from "@/lib/storefront-firestore"

export function SearchClient() {
  const searchParams = useSearchParams()
  const query = searchParams.get("q") || ""

  const local = useMemo(() => (query ? searchProducts(query) : []), [query])
  const [products, setProducts] = useState<Product[]>(local)

  useEffect(() => {
    setProducts(local)
    if (!query) return

    let active = true
    ;(async () => {
      try {
        const all = await listProductsForStorefront(500)
        if (!active) return
        if (!all || all.length === 0) return

        const q = query.trim().toLowerCase()
        const filtered = all.filter((p) => {
          const hay = `${p.name ?? ""} ${p.description ?? ""} ${p.category ?? ""} ${p.subcategory ?? ""} ${(p.tags ?? []).join(" ")}`
            .toLowerCase()
            .trim()
          return hay.includes(q)
        })

        setProducts(filtered)
      } catch {
        // keep local fallback
      }
    })()

    return () => {
      active = false
    }
  }, [query, local])

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-8">
            <h1 className="text-4xl font-bold text-foreground">{query ? `Search Results for \"${query}\"` : "Search Products"}</h1>
            {query && <p className="text-muted-foreground mt-2">{products.length} products found</p>}
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          {!query ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Enter a search query to find products.</p>
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No products found matching your search.</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
