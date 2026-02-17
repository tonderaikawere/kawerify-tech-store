"use client"

import Link from "next/link"
import Image from "next/image"
import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import type { FirestoreProduct } from "@/lib/products-firestore"
import { listAllProducts, removeProduct } from "@/lib/products-firestore"
import { useToast } from "@/hooks/use-toast"

export default function AdminProductsPage() {
  const { user, loading, isAdmin } = useAuth()
  const { toast } = useToast()

  const [products, setProducts] = useState<FirestoreProduct[]>([])
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [activeCategory, setActiveCategory] = useState<string>("")
  const [search, setSearch] = useState("")
  const [showSuggestions, setShowSuggestions] = useState(false)

  const state = useMemo(() => {
    if (loading) return "loading"
    if (!user) return "signed_out"
    if (!isAdmin) return "forbidden"
    return "ok"
  }, [loading, user, isAdmin])

  const refresh = async () => {
    setLoadingProducts(true)
    try {
      const list = await listAllProducts()
      setProducts(list)
    } catch {
      setProducts([])
    } finally {
      setLoadingProducts(false)
    }
  }

  useEffect(() => {
    if (state !== "ok") return
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  const onDelete = async (id: string) => {
    try {
      await removeProduct(id)
      toast({ title: "Deleted", description: `Product ${id} deleted.` })
      refresh()
    } catch {
      toast({ title: "Failed", description: "Couldn't delete product." })
    }
  }

  const getPrimaryImageUrl = (p: FirestoreProduct) => {
    const first = Array.isArray((p as any).images) ? (p as any).images[0] : null
    const url = typeof first === "string" ? first.trim() : ""
    if (!url) return null
    if (url.startsWith("http://") || url.startsWith("https://")) return url
    return null
  }

  const catalog = useMemo(() => {
    const byCategory = new Map<string, Map<string, FirestoreProduct[]>>()

    for (const p of products) {
      const category = String((p as any).category || "Uncategorized").trim() || "Uncategorized"
      const subcategoryRaw = (p as any).subcategory
      const subcategory = String(subcategoryRaw || "General").trim() || "General"

      if (!byCategory.has(category)) byCategory.set(category, new Map())
      const bySub = byCategory.get(category) as Map<string, FirestoreProduct[]>
      if (!bySub.has(subcategory)) bySub.set(subcategory, [])
      ;(bySub.get(subcategory) as FirestoreProduct[]).push(p)
    }

    const categories = Array.from(byCategory.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([category, bySub]) => {
        const subcategories = Array.from(bySub.entries())
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([subcategory, items]) => ({
            subcategory,
            items: items.slice().sort((x, y) => String((x as any).name || "").localeCompare(String((y as any).name || ""))),
          }))

        const total = subcategories.reduce((sum, s) => sum + s.items.length, 0)
        return { category, subcategories, total }
      })

    return categories
  }, [products])

  const totalCatalogCount = useMemo(() => products.length, [products.length])

  const filteredBySearch = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return products
    return products.filter((p) => {
      const hay = `${p.id ?? ""} ${p.name ?? ""} ${p.description ?? ""} ${p.category ?? ""} ${p.subcategory ?? ""} ${(p.tags ?? []).join(" ")}`
        .toLowerCase()
        .trim()
      return hay.includes(q)
    })
  }, [products, search])

  const suggestions = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return [] as { value: string; label: string }[]

    const out: { value: string; label: string }[] = []
    const seen = new Set<string>()

    for (const p of products) {
      const id = String(p.id || "")
      const name = String(p.name || "")
      const category = String((p as any).category || "")
      const subcategory = String((p as any).subcategory || "")

      const values = [id, name, category, subcategory, ...(p.tags || [])].filter(Boolean)
      const matches = values.some((v) => String(v).toLowerCase().includes(q))
      if (!matches) continue

      const label = `${id} — ${name}`.trim()
      if (!label || seen.has(label)) continue
      seen.add(label)
      out.push({ value: id || name, label })
      if (out.length >= 8) break
    }

    return out
  }, [products, search])

  useEffect(() => {
    if (!activeCategory && catalog.length > 0) {
      setActiveCategory(catalog[0].category)
    }
  }, [activeCategory, catalog])

  const active = useMemo(() => {
    if (!activeCategory) return null
    return catalog.find((c) => c.category === activeCategory) || null
  }, [activeCategory, catalog])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Products</h1>
          <p className="text-muted-foreground mt-1">Add, edit, and remove products (images are URLs).</p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" className="bg-transparent">
            <Link href="/admin">Back</Link>
          </Button>
          <Button asChild>
            <Link href="/admin/products/new">Add Product</Link>
          </Button>
        </div>
      </div>

      {state === "loading" ? <div className="text-muted-foreground">Loading...</div> : null}

      {state === "signed_out" ? (
        <Card>
          <CardHeader>
            <CardTitle>Sign in required</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/login?next=/admin/products">Go to login</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {state === "forbidden" ? (
        <Card>
          <CardHeader>
            <CardTitle>Access denied</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">You are not in the admins list.</p>
          </CardContent>
        </Card>
      ) : null}

      {state === "ok" ? (
        <Card>
          <CardHeader>
            <CardTitle>Catalog</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingProducts ? (
              <div className="text-sm text-muted-foreground">Loading products...</div>
            ) : products.length === 0 ? (
              <div className="text-sm text-muted-foreground">No products found. Run the import script first.</div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div className="text-xs text-muted-foreground">Loaded {totalCatalogCount} products</div>

                  <div className="relative w-full md:max-w-md">
                    <input
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value)
                        setShowSuggestions(true)
                      }}
                      onFocus={() => setShowSuggestions(true)}
                      onBlur={() => {
                        // allow click
                        setTimeout(() => setShowSuggestions(false), 150)
                      }}
                      placeholder="Search products (id, name, category, tags...)"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    />

                    {showSuggestions && suggestions.length > 0 ? (
                      <div className="absolute z-20 mt-1 w-full rounded-md border border-border bg-card shadow-sm overflow-hidden">
                        {suggestions.map((s) => (
                          <button
                            key={s.label}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              setSearch(s.value)
                              setShowSuggestions(false)
                            }}
                            className="w-full text-left px-3 py-2 text-sm hover:bg-muted"
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>

                {search.trim() ? (
                  <div className="space-y-3">
                    <div className="text-xs text-muted-foreground">Found {filteredBySearch.length} results</div>
                    <div className="rounded-lg border border-border bg-background">
                      <div className="px-4 py-3 border-b border-border font-semibold text-foreground">Search results</div>
                      <div className="px-4 py-3 space-y-3">
                        {filteredBySearch.map((p) => (
                          <div key={p.id} className="flex items-center justify-between gap-4 border-b border-border/60 pb-3 last:border-b-0 last:pb-0">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative h-12 w-12 overflow-hidden rounded-md border border-border bg-muted shrink-0">
                                {getPrimaryImageUrl(p) ? (
                                  <Image src={getPrimaryImageUrl(p) as string} alt={p.name} fill sizes="48px" className="object-cover" />
                                ) : null}
                              </div>
                              <div className="min-w-0">
                                <div className="font-semibold text-foreground truncate">{p.name}</div>
                                <div className="text-xs text-muted-foreground truncate">{p.id} • {p.category}{p.subcategory ? ` • ${p.subcategory}` : ""}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="text-sm font-semibold text-foreground shrink-0">${Number(p.price || 0).toFixed(2)}</div>
                              <div className="flex items-center gap-2">
                                <Button asChild size="sm" variant="outline" className="bg-transparent">
                                  <Link href={`/admin/products/edit?productId=${encodeURIComponent(p.id)}`}>Edit</Link>
                                </Button>
                                <Button size="sm" variant="destructive" onClick={() => onDelete(p.id)}>
                                  Delete
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {catalog.map((cat) => {
                        const isActive = cat.category === activeCategory
                        return (
                          <button
                            key={cat.category}
                            type="button"
                            onClick={() => setActiveCategory(cat.category)}
                            className={`shrink-0 rounded-full border px-3 py-1 text-sm transition-colors ${
                              isActive
                                ? "bg-secondary text-secondary-foreground border-border"
                                : "bg-transparent text-muted-foreground border-border hover:bg-muted"
                            }`}
                          >
                            {cat.category}
                            <span className="ml-2 text-xs opacity-70">{cat.total}</span>
                          </button>
                        )
                      })}
                    </div>

                    {!active ? null : (
                      <div className="space-y-5">
                        {active.subcategories.map((sub) => (
                          <div key={`${active.category}::${sub.subcategory}`} className="rounded-lg border border-border bg-background">
                            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                              <div className="text-sm font-semibold text-foreground truncate">{sub.subcategory}</div>
                              <div className="text-xs text-muted-foreground shrink-0">{sub.items.length}</div>
                            </div>

                            <div className="px-4 py-3 space-y-3">
                              {sub.items.map((p) => (
                                <div key={p.id} className="flex items-center justify-between gap-4 border-b border-border/60 pb-3 last:border-b-0 last:pb-0">
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className="relative h-12 w-12 overflow-hidden rounded-md border border-border bg-muted shrink-0">
                                      {getPrimaryImageUrl(p) ? (
                                        <Image
                                          src={getPrimaryImageUrl(p) as string}
                                          alt={p.name}
                                          fill
                                          sizes="48px"
                                          className="object-cover"
                                        />
                                      ) : null}
                                    </div>

                                    <div className="min-w-0">
                                      <div className="font-semibold text-foreground truncate">{p.name}</div>
                                      <div className="text-xs text-muted-foreground truncate">{p.id}</div>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <div className="text-sm font-semibold text-foreground shrink-0">${Number(p.price || 0).toFixed(2)}</div>
                                    <div className="flex items-center gap-2">
                                      <Button asChild size="sm" variant="outline" className="bg-transparent">
                                        <Link href={`/admin/products/edit?productId=${encodeURIComponent(p.id)}`}>Edit</Link>
                                      </Button>
                                      <Button size="sm" variant="destructive" onClick={() => onDelete(p.id)}>
                                        Delete
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}
