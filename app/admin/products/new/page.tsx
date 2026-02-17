"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/lib/auth-context"
import { useToast } from "@/hooks/use-toast"
import type { FirestoreProduct } from "@/lib/products-firestore"
import { listAllProducts, upsertProduct } from "@/lib/products-firestore"
import { firestore } from "@/lib/firebase"
import { categories as localCategories } from "@/lib/products-data"

export default function AdminNewProductPage() {
  const router = useRouter()
  const { user, loading, isAdmin } = useAuth()
  const { toast } = useToast()

  const state = useMemo(() => {
    if (loading) return "loading"
    if (!user) return "signed_out"
    if (!isAdmin) return "forbidden"
    return "ok"
  }, [loading, user, isAdmin])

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

  const [allProducts, setAllProducts] = useState<FirestoreProduct[]>([])
  const [subcategoryMode, setSubcategoryMode] = useState<"select" | "new">("select")
  const [newSubcategory, setNewSubcategory] = useState("")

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

  const submittingDisabled = state !== "ok"

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (state !== "ok") return

    const finalSubcategory = subcategoryMode === "new" ? newSubcategory.trim() : form.subcategory.trim()

    const product: FirestoreProduct = {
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

    if (!product.id || !product.name || !product.category) {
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
      await upsertProduct(product)
      toast({ title: "Saved", description: "Product created." })
      router.push(`/admin/products/edit?productId=${encodeURIComponent(product.id)}`)
    } catch {
      toast({ title: "Failed", description: "Could not save product." })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Add Product</h1>
          <p className="text-muted-foreground mt-1">Create a new product using image URLs.</p>
        </div>
        <Button asChild variant="outline" className="bg-transparent">
          <Link href="/admin/products">Back</Link>
        </Button>
      </div>

      {state === "loading" ? <div className="text-muted-foreground">Loading...</div> : null}
      {state === "signed_out" ? (
        <Card>
          <CardHeader>
            <CardTitle>Sign in required</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/login?next=/admin/products/new">Go to login</Link>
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
            <CardTitle>Product Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="id">Product ID</Label>
                      <Input id="id" required value={form.id} onChange={(e) => setForm((p) => ({ ...p, id: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        required
                        value={form.name}
                        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={form.description}
                        onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="category">Category</Label>
                        <select
                          id="category"
                          required
                          value={form.category}
                          onChange={(e) => {
                            setForm((p) => ({ ...p, category: e.target.value, subcategory: "", id: "" }))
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
                          <Input
                            id="subcategory"
                            value={form.subcategory}
                            onChange={(e) => setForm((p) => ({ ...p, subcategory: e.target.value }))}
                          />
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="price">Price</Label>
                        <Input
                          id="price"
                          required
                          type="number"
                          value={form.price}
                          onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="originalPrice">Original Price</Label>
                        <Input
                          id="originalPrice"
                          type="number"
                          value={form.originalPrice}
                          onChange={(e) => setForm((p) => ({ ...p, originalPrice: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="images">Images (one URL per line)</Label>
                      <Textarea id="images" value={form.images} onChange={(e) => setForm((p) => ({ ...p, images: e.target.value }))} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="colors">Colors (comma separated)</Label>
                        <Input
                          id="colors"
                          value={form.colors}
                          onChange={(e) => setForm((p) => ({ ...p, colors: e.target.value }))}
                        />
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

                    <Button type="submit" disabled={submittingDisabled}>
                      Save Product
                    </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}
