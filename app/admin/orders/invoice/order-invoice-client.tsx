"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useAuth } from "@/lib/auth-context"
import type { Order } from "@/lib/order"
import { getOrderFromFirestore } from "@/lib/orders-firestore"

export function AdminOrderInvoiceClient() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get("orderId")

  const { user, loading, isAdmin } = useAuth()

  const state = useMemo(() => {
    if (loading) return "loading"
    if (!user) return "signed_out"
    if (!isAdmin) return "forbidden"
    return "ok"
  }, [loading, user, isAdmin])

  const [loadingOrder, setLoadingOrder] = useState(false)
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    if (state !== "ok") return
    if (!orderId) return

    let active = true
    setLoadingOrder(true)

    ;(async () => {
      try {
        const o = await getOrderFromFirestore(orderId)
        if (!active) return
        setOrder(o)
      } catch {
        if (active) setOrder(null)
      } finally {
        if (active) setLoadingOrder(false)
      }
    })()

    return () => {
      active = false
    }
  }, [state, orderId])

  if (state === "loading") return <div className="text-muted-foreground">Loading...</div>

  if (state === "signed_out") {
    return (
      <Card>
        <CardContent className="p-6">
          <Button asChild>
            <Link href={`/login?next=${encodeURIComponent(`/admin/orders/invoice?orderId=${orderId ?? ""}`)}`}>Go to login</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (state === "forbidden") {
    return (
      <Card>
        <CardContent className="p-6 text-muted-foreground">Access denied.</CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <div className="text-lg font-semibold text-foreground">Invoice</div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" className="bg-transparent">
            <Link href="/admin/orders">Back</Link>
          </Button>
          <Button onClick={() => window.print()}>Print</Button>
        </div>
      </div>

      {loadingOrder ? (
        <div className="text-muted-foreground">Loading order...</div>
      ) : !order ? (
        <Card>
          <CardContent className="p-6 text-muted-foreground">Order not found.</CardContent>
        </Card>
      ) : (
        <div className="rounded-lg border border-border bg-background p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-2xl font-bold text-foreground">Kawerify Tech</div>
              <div className="text-sm text-muted-foreground">Invoice</div>
            </div>
            <div className="text-right text-sm">
              <div className="text-muted-foreground">Order</div>
              <div className="font-semibold text-foreground">{order.id}</div>
              <div className="text-muted-foreground mt-2">Date</div>
              <div className="font-semibold text-foreground">{order.createdAt}</div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="rounded-md border border-border/60 p-3">
              <div className="font-semibold text-foreground">Bill to</div>
              <div className="text-muted-foreground mt-1">
                {order.customer.firstName} {order.customer.lastName}
                <br />
                {order.customer.email}
                <br />
                {order.customer.phone}
              </div>
            </div>
            <div className="rounded-md border border-border/60 p-3">
              <div className="font-semibold text-foreground">Ship to</div>
              <div className="text-muted-foreground mt-1">
                {order.customer.address}
                <br />
                {order.customer.city}, {order.customer.state} {order.customer.zip}
                <br />
                {order.customer.country}
              </div>
            </div>
          </div>

          <div className="mt-6 overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2">Item</th>
                  <th className="text-right py-2">Qty</th>
                  <th className="text-right py-2">Price</th>
                  <th className="text-right py-2">Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((i) => (
                  <tr key={`${i.productId}-${i.selectedColor ?? ""}-${i.selectedSize ?? ""}`} className="border-b border-border/60">
                    <td className="py-2">
                      <div className="font-medium text-foreground">{i.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {i.productId}
                        {i.selectedColor ? ` • ${i.selectedColor}` : ""}
                        {i.selectedSize ? ` • ${i.selectedSize}` : ""}
                      </div>
                    </td>
                    <td className="py-2 text-right">{i.quantity}</td>
                    <td className="py-2 text-right">${i.price.toFixed(2)}</td>
                    <td className="py-2 text-right">${(i.price * i.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="text-sm text-muted-foreground">
              Need help? WhatsApp/Call +263 71 626 4988 • contact@kawerifytech.com
            </div>
            <div className="ml-auto w-full md:max-w-sm text-sm">
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-semibold text-foreground">${order.summary.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-semibold text-foreground">${order.summary.shipping.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Tax</span>
                <span className="font-semibold text-foreground">${order.summary.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2 border-t border-border mt-2 text-base">
                <span className="font-bold text-foreground">Total</span>
                <span className="font-bold text-foreground">${order.summary.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
