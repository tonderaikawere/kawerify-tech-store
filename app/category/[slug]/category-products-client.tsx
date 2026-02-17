"use client"

import { useEffect, useState } from "react"
import { ProductCard } from "@/components/product-card"
import type { Product } from "@/lib/types"
import { listProductsByCategoryForStorefront } from "@/lib/storefront-firestore"
import { getProductsByCategory } from "@/lib/products-data"

export function CategoryProductsClient({ categoryName }: { categoryName: string }) {
  const [products, setProducts] = useState<Product[]>(() => getProductsByCategory(categoryName))

  useEffect(() => {
    let active = true

    ;(async () => {
      try {
        const list = await listProductsByCategoryForStorefront(categoryName, 400)
        if (!active) return
        if (list && list.length > 0) setProducts(list)
      } catch {
        // keep local fallback
      }
    })()

    return () => {
      active = false
    }
  }, [categoryName])

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No products found in this category.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
