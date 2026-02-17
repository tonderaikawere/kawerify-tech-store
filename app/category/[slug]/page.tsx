import { notFound } from "next/navigation"
import { Suspense } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { categories } from "@/lib/products-data"
import { CategoryProductsClient } from "@/app/category/[slug]/category-products-client"

export function generateStaticParams() {
  return categories.map((category) => ({
    slug: category.slug,
  }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const category = categories.find((c) => c.slug === slug)

  if (!category) {
    return {
      title: "Category Not Found",
    }
  }

  return {
    title: `${category.name} - Kawerify Tech Store`,
    description: `Shop our ${category.name} collection with great prices and fast shipping.`,
  }
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const category = categories.find((c) => c.slug === slug)

  if (!category) {
    notFound()
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-8">
            <h1 className="text-4xl font-bold text-foreground">{category.name}</h1>
            <p className="text-muted-foreground mt-2">Browse products available in this category.</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <Suspense fallback={<div className="text-muted-foreground">Loading products...</div>}>
            <CategoryProductsClient categoryName={category.name} />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  )
}
