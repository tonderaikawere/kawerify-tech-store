"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

import { useAuth } from "@/lib/auth-context"
import type { FirestoreOrder } from "@/lib/orders-firestore"
import { listOrdersForUser } from "@/lib/orders-firestore"
import { OrderStatusTimeline } from "@/components/order-status-timeline"

export default function OrdersPage() {
  const { user, loading } = useAuth()

  const [orders, setOrders] = useState<FirestoreOrder[]>([])
  const [loadingOrders, setLoadingOrders] = useState(false)
  const [search, setSearch] = useState("")

  useEffect(() => {
    if (!user) {
      setOrders([])
      return
    }

    let active = true
    setLoadingOrders(true)

    ;(async () => {
      try {
        const list = await listOrdersForUser(user.uid)
        if (active) setOrders(list)
      } catch {
        if (active) setOrders([])
      } finally {
        if (active) setLoadingOrders(false)
      }
    })()

    return () => {
      active = false
    }
  }, [user])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return orders
    return orders.filter((o) => {
      const hay = `${o.id || ""} ${(o as any)?.status || ""} ${(o as any)?.createdAt || ""}`.toLowerCase().trim()
      return hay.includes(q)
    })
  }, [orders, search])

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="container mx-auto px-4 py-10 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">My Orders</h1>
              <p className="text-muted-foreground mt-2">View your order history and print receipts.</p>
            </div>
            <Button asChild variant="outline" className="bg-transparent">
              <Link href="/account">Back to account</Link>
            </Button>
          </div>

          {loading ? <div className="text-muted-foreground">Loading...</div> : null}

          {!loading && !user ? (
            <Card>
              <CardHeader>
                <CardTitle>Sign in required</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-muted-foreground">Sign in to view your orders.</div>
                <Button asChild>
                  <Link href="/login?next=/orders">Go to login</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Order history</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative w-full md:max-w-md">
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search orders (id, status, date...)"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>

                {loadingOrders ? (
                  <div className="text-sm text-muted-foreground">Loading orders...</div>
                ) : filtered.length === 0 ? (
                  <div className="text-sm text-muted-foreground">No orders found.</div>
                ) : (
                  <div className="space-y-3">
                    {filtered.map((o) => (
                      <div key={o.id} className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 rounded-lg border border-border p-4">
                        <div className="min-w-0">
                          <div className="font-semibold text-foreground truncate">Order {o.id}</div>
                          <div className="text-xs text-muted-foreground truncate">
                            {String((o as any)?.createdAt || "")} • Status: {String((o as any)?.status || "pending")} • Delivery: 14–28 days
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-sm font-bold text-foreground shrink-0">${Number((o as any)?.summary?.total || 0).toFixed(2)}</div>
                          <Button asChild size="sm" variant="outline" className="bg-transparent">
                            <Link href={`/order-confirmation?orderId=${encodeURIComponent(o.id)}`}>View</Link>
                          </Button>
                          <Button asChild size="sm" variant="outline" className="bg-transparent">
                            <Link href={`/account/receipt?orderId=${encodeURIComponent(o.id)}`}>Receipt</Link>
                          </Button>
                        </div>
                        <div className="w-full">
                          <OrderStatusTimeline status={((o as any)?.status || "pending") as any} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
