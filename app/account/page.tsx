"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { getDoc, doc } from "firebase/firestore"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageSquare } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { firebaseAuth, firestore } from "@/lib/firebase"
import { signOut } from "firebase/auth"
import type { FirestoreOrder } from "@/lib/orders-firestore"
import { listOrdersForUser } from "@/lib/orders-firestore"
import { OrderStatusTimeline } from "@/components/order-status-timeline"

export default function AccountPage() {
  const router = useRouter()
  const { user, loading, isAdmin } = useAuth()

  const [orders, setOrders] = useState<FirestoreOrder[]>([])
  const [loadingOrders, setLoadingOrders] = useState(false)
  const [clientDoc, setClientDoc] = useState<any | null>(null)
  const [loadingClientDoc, setLoadingClientDoc] = useState(false)

  const logout = async () => {
    try {
      await signOut(firebaseAuth)
    } catch {
      // ignore
    }
    router.replace("/")
  }

  useEffect(() => {
    if (!user) {
      setOrders([])
      setClientDoc(null)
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

    setLoadingClientDoc(true)
    ;(async () => {
      try {
        const snap = await getDoc(doc(firestore, "clients", user.uid))
        if (active) setClientDoc(snap.exists() ? snap.data() : null)
      } catch {
        if (active) setClientDoc(null)
      } finally {
        if (active) setLoadingClientDoc(false)
      }
    })()

    return () => {
      active = false
    }
  }, [user])

  const stats = useMemo(() => {
    const totalOrders = orders.length
    const totalSpent = orders.reduce((sum, o) => sum + (Number((o as any)?.summary?.total) || 0), 0)
    const lastOrder = orders[0] || null
    return { totalOrders, totalSpent, lastOrder }
  }, [orders])

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-10 space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Account</h1>
            <p className="text-muted-foreground mt-2">Manage your profile, view orders, and print receipts.</p>
          </div>

          {loading ? (
            <div className="mt-10 text-muted-foreground">Loading...</div>
          ) : !user ? (
            <div className="mt-10">
              <Card>
                <CardHeader>
                  <CardTitle>You’re not signed in</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">Sign in to place orders and track your activity.</p>
                  <Button asChild>
                    <Link href="/login?next=/account">Sign in</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Profile</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <div>
                      <div className="text-xs text-muted-foreground">Name</div>
                      <div className="font-semibold text-foreground">{user.displayName || "—"}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Email</div>
                      <div className="font-semibold text-foreground">{user.email || "—"}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">UID</div>
                      <div className="font-mono text-xs text-foreground break-all">{user.uid}</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <div className="text-xs text-muted-foreground">Orders</div>
                      <div className="text-2xl font-bold text-foreground">{loadingOrders ? "—" : stats.totalOrders}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Total spent</div>
                      <div className="text-2xl font-bold text-foreground">{loadingOrders ? "—" : `$${stats.totalSpent.toFixed(2)}`}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Last order</div>
                      <div className="font-semibold text-foreground">{stats.lastOrder?.id || "—"}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {isAdmin ? (
                    <Button asChild className="w-full">
                      <Link href="/admin">Open Admin Dashboard</Link>
                    </Button>
                  ) : null}
                  <Button asChild variant="outline" className="w-full bg-transparent justify-start gap-2">
                    <Link href="/chat">
                      <MessageSquare className="h-4 w-4" />
                      Chat with Admin
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full bg-transparent">
                    <Link href="/orders">Orders</Link>
                  </Button>
                  <Button variant="outline" className="w-full bg-transparent" onClick={logout}>
                    Sign out
                  </Button>
                </CardContent>
              </Card>

              <Card className="lg:col-span-3">
                <CardHeader>
                  <CardTitle>Cart snapshot</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingClientDoc ? (
                    <div className="text-sm text-muted-foreground">Loading cart...</div>
                  ) : !clientDoc?.cart ? (
                    <div className="text-sm text-muted-foreground">No saved cart yet.</div>
                  ) : (
                    <div className="space-y-3">
                      <div className="text-sm text-muted-foreground">
                        {clientDoc.cart.totalItems ?? 0} item(s) • Total ${Number(clientDoc.cart.totalPrice ?? 0).toFixed(2)}
                      </div>
                      <div className="space-y-2">
                        {(clientDoc.cart.items || []).slice(0, 8).map((it: any, idx: number) => (
                          <div key={idx} className="flex items-center justify-between gap-4 border-b border-border pb-2 last:border-b-0 last:pb-0">
                            <div className="min-w-0">
                              <div className="font-semibold text-foreground truncate">{it?.product?.name || it?.product?.id || "Item"}</div>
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
                      <Button asChild variant="outline" className="bg-transparent">
                        <Link href="/cart">Open cart</Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="lg:col-span-3">
                <CardHeader>
                  <CardTitle>Order history</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingOrders ? (
                    <div className="text-sm text-muted-foreground">Loading orders...</div>
                  ) : orders.length === 0 ? (
                    <div className="text-sm text-muted-foreground">No orders found yet.</div>
                  ) : (
                    <div className="space-y-3">
                      {orders.map((o) => (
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
                          <div className="md:col-span-3 w-full">
                            <div className="mt-3">
                              <OrderStatusTimeline status={((o as any)?.status || "pending") as any} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
