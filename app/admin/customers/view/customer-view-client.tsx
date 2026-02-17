"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { doc, getDoc } from "firebase/firestore"
import { firestore } from "@/lib/firebase"

export function AdminCustomerViewClient() {
  const searchParams = useSearchParams()
  const customerId = searchParams.get("customerId")

  const { user, loading, isAdmin } = useAuth()

  const state = useMemo(() => {
    if (loading) return "loading"
    if (!user) return "signed_out"
    if (!isAdmin) return "forbidden"
    return "ok"
  }, [loading, user, isAdmin])

  const [loadingClient, setLoadingClient] = useState(false)
  const [client, setClient] = useState<any | null>(null)

  useEffect(() => {
    if (state !== "ok") return
    if (!customerId) {
      setClient(null)
      return
    }

    let active = true
    setLoadingClient(true)

    ;(async () => {
      try {
        const snap = await getDoc(doc(firestore, "clients", customerId))
        if (!active) return
        setClient(snap.exists() ? ({ id: snap.id, ...snap.data() } as any) : null)
      } catch {
        if (active) setClient(null)
      } finally {
        if (active) setLoadingClient(false)
      }
    })()

    return () => {
      active = false
    }
  }, [state, customerId])

  if (state === "loading") return <div className="text-muted-foreground">Loading...</div>

  if (state === "signed_out") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Sign in required</CardTitle>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href={`/login?next=${encodeURIComponent(`/admin/customers/view?customerId=${customerId ?? ""}`)}`}>Go to login</Link>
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
          <div className="text-muted-foreground">You are not in the admins list.</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Customer</h1>
          <p className="text-muted-foreground mt-1">View customer profile and cart snapshot.</p>
        </div>
        <Button asChild variant="outline" className="bg-transparent">
          <Link href="/admin/customers">Back</Link>
        </Button>
      </div>

      {!customerId ? (
        <Card>
          <CardHeader>
            <CardTitle>Missing customerId</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">Open this page from the customers list.</CardContent>
        </Card>
      ) : loadingClient ? (
        <div className="text-muted-foreground">Loading customer...</div>
      ) : !client ? (
        <Card>
          <CardHeader>
            <CardTitle>Customer not found</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">No client with ID: {customerId}</CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-muted-foreground">UID</div>
                <div className="font-semibold text-foreground break-all">{client.uid || client.id}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Email</div>
                <div className="font-semibold text-foreground break-all">{client.email || ""}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Name</div>
                <div className="font-semibold text-foreground">{client.displayName || ""}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Last login</div>
                <div className="font-semibold text-foreground">{client.lastLoginAt || ""}</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cart snapshot</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm text-muted-foreground">
                Items: <span className="font-semibold text-foreground">{client.cart?.totalItems ?? 0}</span> • Total:{" "}
                <span className="font-semibold text-foreground">${Number(client.cart?.totalPrice ?? 0).toFixed(2)}</span> • Updated:{" "}
                <span className="font-semibold text-foreground">{client.cart?.updatedAt || ""}</span>
              </div>

              {Array.isArray(client.cart?.items) && client.cart.items.length > 0 ? (
                <div className="rounded-md border border-border/60 bg-background">
                  <div className="px-3 py-2 border-b border-border/60 text-sm font-semibold">Items</div>
                  <div className="p-3 space-y-2">
                    {client.cart.items.map((it: any, idx: number) => (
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
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
