"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { firestore } from "@/lib/firebase"
import type { FirestoreOrder } from "@/lib/orders-firestore"

export default function AdminOrdersPage() {
  const { user, loading, isAdmin } = useAuth()
  const [orders, setOrders] = useState<FirestoreOrder[]>([])
  const [loadingOrders, setLoadingOrders] = useState(false)

  const state = useMemo(() => {
    if (loading) return "loading"
    if (!user) return "signed_out"
    if (!isAdmin) return "forbidden"
    return "ok"
  }, [loading, user, isAdmin])

  useEffect(() => {
    if (state !== "ok") return

    let active = true
    setLoadingOrders(true)

    ;(async () => {
      try {
        const q = query(collection(firestore, "orders"), orderBy("createdAtServer", "desc"), limit(50))
        const snap = await getDocs(q)
        const list = snap.docs.map((d) => d.data() as FirestoreOrder)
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
  }, [state])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
          <p className="text-muted-foreground mt-1">Recent orders placed by customers.</p>
        </div>
        <Button asChild variant="outline" className="bg-transparent">
          <Link href="/admin">Back to Dashboard</Link>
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
              <Link href="/login?next=/admin/orders">Go to login</Link>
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
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingOrders ? (
              <div className="text-sm text-muted-foreground">Loading orders...</div>
            ) : orders.length === 0 ? (
              <div className="text-sm text-muted-foreground">No orders found.</div>
            ) : (
              <div className="space-y-3">
                {orders.map((o) => (
                  <div key={o.id} className="flex items-center justify-between gap-4 border-b border-border pb-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-foreground">{o.id}</div>
                      <div className="text-xs text-muted-foreground truncate">
                        {o.customer?.firstName} {o.customer?.lastName} • {o.customer?.phone} • {o.customer?.email}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button asChild size="sm" variant="outline" className="bg-transparent">
                        <Link href={`/admin/orders/view?orderId=${encodeURIComponent(o.id)}`}>View</Link>
                      </Button>
                      <Button asChild size="sm" variant="outline" className="bg-transparent">
                        <Link href={`/admin/orders/invoice?orderId=${encodeURIComponent(o.id)}`}>Invoice</Link>
                      </Button>
                      <div className="text-right">
                        <div className="font-bold text-foreground">${o.summary?.total?.toFixed?.(2) ?? "—"}</div>
                        <div className="text-xs text-muted-foreground">{o.status}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}
