"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { collection, getDocs, orderBy, query } from "firebase/firestore"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { firestore } from "@/lib/firebase"

export default function AdminCustomersPage() {
  const { user, loading, isAdmin } = useAuth()

  const [clients, setClients] = useState<any[]>([])
  const [loadingClients, setLoadingClients] = useState(false)
  const [search, setSearch] = useState("")

  const state = useMemo(() => {
    if (loading) return "loading"
    if (!user) return "signed_out"
    if (!isAdmin) return "forbidden"
    return "ok"
  }, [loading, user, isAdmin])

  if (state === "loading") return <div className="text-muted-foreground">Loading...</div>

  if (state === "signed_out") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Sign in required</CardTitle>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/login?next=/admin/customers">Go to login</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (state === "forbidden") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Access denied</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">You are not in the admins list.</p>
        </CardContent>
      </Card>
    )
  }

  useEffect(() => {
    if (state !== "ok") return
    let active = true
    setLoadingClients(true)

    ;(async () => {
      try {
        const q = query(collection(firestore, "clients"), orderBy("lastLoginAt", "desc"))
        const snap = await getDocs(q)
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        if (active) setClients(list)
      } catch {
        if (active) setClients([])
      } finally {
        if (active) setLoadingClients(false)
      }
    })()

    return () => {
      active = false
    }
  }, [state])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return clients
    return clients.filter((c) => {
      const hay = `${c.uid || c.id || ""} ${c.email || ""} ${c.displayName || ""} ${c.phone || ""}`.toLowerCase()
      return hay.includes(q)
    })
  }, [clients, search])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Customers</h1>
          <p className="text-muted-foreground mt-1">All users from the Firestore <code>clients</code> collection.</p>
        </div>
        <Button asChild variant="outline" className="bg-transparent">
          <Link href="/admin">Back</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Client list</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative w-full md:max-w-md">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by email, name, uid..."
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>

          {loadingClients ? (
            <div className="text-sm text-muted-foreground">Loading customers...</div>
          ) : filtered.length === 0 ? (
            <div className="text-sm text-muted-foreground">No customers found.</div>
          ) : (
            <div className="space-y-3">
              <div className="text-xs text-muted-foreground">Showing {filtered.length} customers</div>
              {filtered.map((c) => (
                <details key={c.id} className="rounded-lg border border-border bg-background">
                  <summary className="cursor-pointer select-none px-4 py-3 hover:bg-muted/40 rounded-lg">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-foreground truncate">{c.displayName || c.email || c.id}</div>
                        <div className="text-xs text-muted-foreground truncate">{c.email || ""} • {c.id}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Button asChild size="sm" variant="outline" className="bg-transparent">
                          <Link href={`/admin/customers/view?customerId=${encodeURIComponent(c.id)}`}>View</Link>
                        </Button>
                        <div className="text-xs text-muted-foreground shrink-0">{c.cart?.totalItems ?? 0} items</div>
                      </div>
                    </div>
                  </summary>

                  <div className="px-4 pb-4 pt-1 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-md border border-border/60 p-3">
                        <div className="text-xs text-muted-foreground">Profile</div>
                        <div className="mt-2 space-y-1 text-sm">
                          <div><span className="text-muted-foreground">UID:</span> {c.uid || c.id}</div>
                          <div><span className="text-muted-foreground">Email:</span> {c.email || ""}</div>
                          <div><span className="text-muted-foreground">Name:</span> {c.displayName || ""}</div>
                          <div><span className="text-muted-foreground">Last login:</span> {c.lastLoginAt || ""}</div>
                        </div>
                      </div>

                      <div className="rounded-md border border-border/60 p-3">
                        <div className="text-xs text-muted-foreground">Cart snapshot</div>
                        <div className="mt-2 space-y-1 text-sm">
                          <div><span className="text-muted-foreground">Items:</span> {c.cart?.totalItems ?? 0}</div>
                          <div><span className="text-muted-foreground">Total:</span> ${Number(c.cart?.totalPrice ?? 0).toFixed(2)}</div>
                          <div><span className="text-muted-foreground">Updated:</span> {c.cart?.updatedAt || ""}</div>
                        </div>
                      </div>
                    </div>

                    {Array.isArray(c.cart?.items) && c.cart.items.length > 0 ? (
                      <div className="rounded-md border border-border/60">
                        <div className="px-3 py-2 border-b border-border/60 text-sm font-semibold">Cart items</div>
                        <div className="p-3 space-y-2">
                          {c.cart.items.map((it: any, idx: number) => (
                            <div key={idx} className="flex items-center justify-between gap-4 border-b border-border/60 pb-2 last:border-b-0 last:pb-0">
                              <div className="min-w-0">
                                <div className="text-sm font-medium text-foreground truncate">{it?.product?.name || it?.product?.id || "Item"}</div>
                                <div className="text-xs text-muted-foreground truncate">
                                  {it?.product?.id || ""}
                                  {it?.selectedColor ? ` • ${it.selectedColor}` : ""}
                                  {it?.selectedSize ? ` • ${it.selectedSize}` : ""}
                                </div>
                              </div>
                              <div className="text-sm text-foreground shrink-0">x{Number(it?.quantity || 0)}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground">No cart saved for this user yet.</div>
                    )}

                    <div className="rounded-md border border-border/60 p-3">
                      <div className="text-xs text-muted-foreground">Raw client document</div>
                      <pre className="mt-2 text-xs overflow-auto whitespace-pre-wrap">{JSON.stringify(c, null, 2)}</pre>
                    </div>
                  </div>
                </details>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
