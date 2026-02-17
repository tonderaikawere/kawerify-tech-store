"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/lib/auth-context"
import { useToast } from "@/hooks/use-toast"
import type { FirestoreProduct } from "@/lib/products-firestore"
import { getProduct, listAllProducts, removeProduct, upsertProduct } from "@/lib/products-firestore"
import { firestore } from "@/lib/firebase"
import { categories as localCategories } from "@/lib/products-data"

export function AdminProductEditClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const productId = searchParams.get("productId")

  const { user, loading, isAdmin } = useAuth()
  const { toast } = useToast()

  const state = useMemo(() => {
    if (loading) return "loading"
    if (!user) return "signed_out"
    if (!isAdmin) return "forbidden"
    return "ok"
  }, [loading, user, isAdmin])

  const [loadingProduct, setLoadingProduct] = useState(false)
  const [product, setProduct] = useState<FirestoreProduct | null>(null)

  const [form, setForm] = useState({
    id: "",
    name: "",
    description: "",
    price: "",
    originalPrice: "",
    category: "",
    subcategory: "",
    images: "",
    colors: "",
    sizes: "",
    tags: "",
    inStock: true,
  })

  const [subcategoryMode, setSubcategoryMode] = useState<"select" | "new">("select")
  const [newSubcategory, setNewSubcategory] = useState("")
  const [allProducts, setAllProducts] = useState<FirestoreProduct[]>([])

  const [categoryOptions, setCategoryOptions] = useState<{ name: string; subcategories: string[] }[]>([])

  useEffect(() => {
    if (state !== "ok") return

    let active = true
    ;(async () => {
      try {
        const snap = await getDocs(collection(firestore, "categories"))
        const list = snap.docs
          .map((d) => d.data() as any)
          .map((c) => ({
            name: String(c?.name || c?.id || "").trim(),
            subcategories: Array.isArray(c?.subcategories) ? c.subcategories.map((s: any) => String(s)) : [],
          }))
          .filter((c) => c.name)

        if (active && list.length > 0) {
          setCategoryOptions(list.sort((a, b) => a.name.localeCompare(b.name)))
          return
        }
      } catch {
        // ignore
      }

      if (active) {
        const fallback = (localCategories as any[])
          .map((c) => ({
            name: String(c?.name || "").trim(),
            subcategories: Array.isArray(c?.subcategories) ? c.subcategories.map((s: any) => String(s)) : [],
          }))
          .filter((c) => c.name)
          .sort((a, b) => a.name.localeCompare(b.name))
        setCategoryOptions(fallback)
      }
    })()

    return () => {
      active = false
    }
  }, [state])

  useEffect(() => {
    if (state !== "ok") return
    let active = true
    ;(async () => {
      try {
        const list = await listAllProducts(500)
        if (!active) return
        setAllProducts(list)
      } catch {
        if (active) setAllProducts([])
      }
    })()
    return () => {
      active = false
    }
  }, [state])

  const selectedCategory = useMemo(() => {
    const v = form.category.trim()
    if (!v) return null
    return categoryOptions.find((c) => c.name === v) || null
  }, [categoryOptions, form.category])

  const subcategoryOptions = useMemo(() => {
    return selectedCategory?.subcategories || []
  }, [selectedCategory])

  const categoryPrefix = useMemo(() => {
    const c = form.category.trim().toLowerCase()
    if (!c) return "PR"
    if (c.includes("clothing")) return "CL"
    if (c.includes("jewelry")) return "JW"
    if (c.includes("gadgets")) return "GD"
    if (c.includes("toys")) return "TY"
    if (c.includes("electronics")) return "EL"
    if (c.includes("home")) return "HL"
    if (c.includes("books")) return "BK"
    return c.slice(0, 2).toUpperCase()
  }, [form.category])

  const suggestedId = useMemo(() => {
    const prefix = categoryPrefix
    const ids = allProducts
      .map((p) => String(p.id || ""))
      .filter((id) => id.toUpperCase().startsWith(prefix + ""))

    let max = 0
    for (const id of ids) {
      const m = id.toUpperCase().match(new RegExp(`^${prefix}(\\d{3,})$`))
      if (!m) continue
      const n = Number(m[1])
      if (Number.isFinite(n)) max = Math.max(max, n)
    }
    const next = String(max + 1).padStart(3, "0")
    return `${prefix}${next}`
  }, [allProducts, categoryPrefix])

  useEffect(() => {
    if (!form.category.trim()) return
    if (form.id.trim()) return
    setForm((p) => ({ ...p, id: suggestedId }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestedId, form.category])

  useEffect(() => {
    if (!form.category) return
    if (subcategoryOptions.length === 0) return
    if (!form.subcategory) return
    if (subcategoryOptions.includes(form.subcategory)) return
    setForm((p) => ({ ...p, subcategory: "" }))
  }, [form.category, form.subcategory, subcategoryOptions])

  useEffect(() => {
    if (state !== "ok") return
    if (!productId) return

    let active = true
    setLoadingProduct(true)

    ;(async () => {
      try {
        const p = await getProduct(productId)
        if (!active) return
        setProduct(p)
        if (p) {
          setForm({
            id: p.id,
            name: p.name ?? "",
            description: p.description ?? "",
            price: String(p.price ?? ""),
            originalPrice: p.originalPrice == null ? "" : String(p.originalPrice),
            category: p.category ?? "",
            subcategory: p.subcategory ?? "",
            images: (p.images ?? []).join("\n"),
            colors: (p.colors ?? []).join(", "),
            sizes: (p.sizes ?? []).join(", "),
            tags: (p.tags ?? []).join(", "),
            inStock: Boolean(p.inStock ?? true),
          })
        }
      } catch {
        if (active) {
          setProduct(null)
        }
      } finally {
        if (active) setLoadingProduct(false)
      }
    })()

    return () => {
      active = false
    }
  }, [state, productId])

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (state !== "ok") return

    const finalSubcategory = subcategoryMode === "new" ? newSubcategory.trim() : form.subcategory.trim()

    const next: FirestoreProduct = {
      id: form.id.trim(),
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price || 0),
      originalPrice: form.originalPrice.trim() ? Number(form.originalPrice) : null,
      category: form.category.trim(),
      subcategory: finalSubcategory || null,
      images: form.images
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      colors: form.colors
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      sizes: form.sizes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      tags: form.tags
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      inStock: form.inStock,
    }

    if (!next.id || !next.name || !next.category) {
      toast({ title: "Missing fields", description: "Please fill in ID, Name, and Category." })
      return
    }

    if (subcategoryMode === "new" && newSubcategory.trim()) {
      try {
        const slug = form.category.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "category"
        const ref = doc(firestore, "categories", slug)
        const snap = await getDoc(ref)
        const existing = snap.exists() ? (snap.data() as any) : {}
        const existingSubs = Array.isArray(existing?.subcategories) ? existing.subcategories.map((s: any) => String(s)) : []
        const nextSubs = Array.from(new Set([...existingSubs, newSubcategory.trim()])).filter(Boolean)
        await setDoc(
          ref,
          {
            id: existing?.id || slug,
            name: existing?.name || form.category.trim(),
            slug,
            subcategories: nextSubs,
          },
          { merge: true },
        )
      } catch {
        // ignore
      }
    }

    try {
      await upsertProduct(next)
      toast({ title: "Saved", description: "Product updated." })
      router.replace(`/admin/products/edit?productId=${encodeURIComponent(next.id)}`)
    } catch {
      toast({ title: "Failed", description: "Could not save product." })
    }
  }

  const onDelete = async () => {
    if (state !== "ok") return
    if (!productId) return

    try {
      await removeProduct(productId)
      toast({ title: "Deleted", description: `Product ${productId} deleted.` })
      router.push("/admin/products")
    } catch {
      toast({ title: "Failed", description: "Couldn't delete product." })
    }
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Edit Product</h1>
          <p className="text-muted-foreground mt-2">Update product fields and images (URLs).</p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" className="bg-transparent">
            <Link href="/admin/products">Back</Link>
          </Button>
          <Button variant="destructive" onClick={onDelete} disabled={state !== "ok" || !productId}>
            Delete
          </Button>
        </div>
      </div>

      {state === "loading" ? <div className="mt-10 text-muted-foreground">Loading...</div> : null}

      {state === "signed_out" ? (
        <div className="mt-10">
          <Card>
            <CardHeader>
              <CardTitle>Sign in required</CardTitle>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href={`/login?next=${encodeURIComponent(`/admin/products/edit?productId=${productId ?? ""}`)}`}>Go to login</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {state === "forbidden" ? (
        <div className="mt-10">
          <Card>
            <CardHeader>
              <CardTitle>Access denied</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">You are not in the admins list.</p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {state === "ok" ? (
        <div className="mt-10">
          {!productId ? (
            <Card>
              <CardHeader>
                <CardTitle>Missing productId</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Open this page from the products list.</p>
              </CardContent>
            </Card>
          ) : loadingProduct ? (
            <div className="text-muted-foreground">Loading product...</div>
          ) : !product ? (
            <Card>
              <CardHeader>
                <CardTitle>Product not found</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">No product with ID: {productId}</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Product Details</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={onSave} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="id">Product ID</Label>
                    <Input id="id" required value={form.id} onChange={(e) => setForm((p) => ({ ...p, id: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <select
                        id="category"
                        required
                        value={form.category}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, category: e.target.value, subcategory: "" }))
                          setSubcategoryMode("select")
                          setNewSubcategory("")
                        }}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      >
                        <option value="" disabled>
                          Select category
                        </option>
                        {categoryOptions.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="subcategory">Subcategory</Label>
                      {subcategoryMode === "new" ? (
                        <Input
                          id="subcategory"
                          value={newSubcategory}
                          placeholder="New subcategory"
                          onChange={(e) => setNewSubcategory(e.target.value)}
                        />
                      ) : subcategoryOptions.length > 0 ? (
                        <select
                          id="subcategory"
                          value={form.subcategory}
                          onChange={(e) => {
                            const v = e.target.value
                            if (v === "__new__") {
                              setSubcategoryMode("new")
                              setForm((p) => ({ ...p, subcategory: "" }))
                              return
                            }
                            setForm((p) => ({ ...p, subcategory: v }))
                          }}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                          <option value="">Select subcategory</option>
                          {subcategoryOptions.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                          <option value="__new__">+ Create new…</option>
                        </select>
                      ) : (
                        <Input id="subcategory" value={form.subcategory} onChange={(e) => setForm((p) => ({ ...p, subcategory: e.target.value }))} />
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">Price</Label>
                      <Input id="price" required type="number" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="originalPrice">Original Price</Label>
                      <Input id="originalPrice" type="number" value={form.originalPrice} onChange={(e) => setForm((p) => ({ ...p, originalPrice: e.target.value }))} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="images">Images (one URL per line)</Label>
                    <Textarea id="images" value={form.images} onChange={(e) => setForm((p) => ({ ...p, images: e.target.value }))} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="colors">Colors (comma separated)</Label>
                      <Input id="colors" value={form.colors} onChange={(e) => setForm((p) => ({ ...p, colors: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sizes">Sizes (comma separated)</Label>
                      <Input id="sizes" value={form.sizes} onChange={(e) => setForm((p) => ({ ...p, sizes: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tags">Tags (comma separated)</Label>
                      <Input id="tags" value={form.tags} onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))} />
                    </div>
                  </div>

                  <Button type="submit">Save Changes</Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      ) : null}
    </div>
  )
}
