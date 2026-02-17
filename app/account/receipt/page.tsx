"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

import { useAuth } from "@/lib/auth-context"
import { getOrderFromFirestore } from "@/lib/orders-firestore"
import type { Order } from "@/lib/order"
import { OrderStatusTimeline } from "@/components/order-status-timeline"

export default function AccountReceiptPage() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get("orderId")
  const { user, loading } = useAuth()

  const [order, setOrder] = useState<Order | null>(null)
  const [loadingOrder, setLoadingOrder] = useState(false)

  useEffect(() => {
    if (!orderId) {
      setOrder(null)
      return
    }

    let active = true
    setLoadingOrder(true)

    ;(async () => {
      try {
        const o = await getOrderFromFirestore(orderId)
        if (active) setOrder(o)
      } catch {
        if (active) setOrder(null)
      } finally {
        if (active) setLoadingOrder(false)
      }
    })()

    return () => {
      active = false
    }
  }, [orderId])

  const canPrint = Boolean(user && order)

  const totals = useMemo(() => {
    const subtotal = Number((order as any)?.summary?.subtotal || 0)
    const shipping = Number((order as any)?.summary?.shipping || 0)
    const tax = Number((order as any)?.summary?.tax || 0)
    const total = Number((order as any)?.summary?.total || 0)
    return { subtotal, shipping, tax, total }
  }, [order])

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="container mx-auto px-4 py-10 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Receipt</h1>
              <p className="text-muted-foreground mt-2">Print your order receipt or save it as PDF.</p>
            </div>
            <div className="flex items-center gap-2">
              <Button asChild variant="outline" className="bg-transparent">
                <Link href="/account">Back</Link>
              </Button>
              <Button variant="outline" className="bg-transparent" onClick={() => window.print()} disabled={!canPrint}>
                Download PDF
              </Button>
              <Button onClick={() => window.print()} disabled={!canPrint}>
                Print
              </Button>
            </div>
          </div>

          {loading ? <div className="text-muted-foreground">Loading...</div> : null}

          {!user ? (
            <Card>
              <CardHeader>
                <CardTitle>Sign in required</CardTitle>
              </CardHeader>
              <CardContent>
                <Button asChild>
                  <Link href={`/login?next=${encodeURIComponent(`/account/receipt?orderId=${orderId || ""}`)}`}>Go to login</Link>
                </Button>
              </CardContent>
            </Card>
          ) : !orderId ? (
            <Card>
              <CardHeader>
                <CardTitle>Missing orderId</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-muted-foreground">Open this page from your account order history.</div>
              </CardContent>
            </Card>
          ) : loadingOrder ? (
            <div className="text-muted-foreground">Loading receipt...</div>
          ) : !order ? (
            <Card>
              <CardHeader>
                <CardTitle>Order not found</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-muted-foreground">No order found for {orderId}</div>
              </CardContent>
            </Card>
          ) : (
            <Card className="print:border-0 print:shadow-none">
              <CardHeader className="print:pb-2">
                <CardTitle>Order {order.id}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-sm text-muted-foreground">Delivery estimate: 14–28 days</div>
                <OrderStatusTimeline status={(order as any)?.status || "pending"} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-md border border-border/60 p-3 print:border-0">
                    <div className="text-xs text-muted-foreground">Customer</div>
                    <div className="mt-2 text-foreground">
                      {(order as any)?.customer?.firstName || ""} {(order as any)?.customer?.lastName || ""}
                      <br />
                      {(order as any)?.customer?.email || ""}
                      <br />
                      {(order as any)?.customer?.phone || ""}
                    </div>
                  </div>
                  <div className="rounded-md border border-border/60 p-3 print:border-0">
                    <div className="text-xs text-muted-foreground">Shipping</div>
                    <div className="mt-2 text-foreground">
                      {(order as any)?.customer?.address || ""}
                      <br />
                      {(order as any)?.customer?.city || ""}, {(order as any)?.customer?.state || ""} {(order as any)?.customer?.zip || ""}
                      <br />
                      {(order as any)?.customer?.country || ""}
                    </div>
                  </div>
                </div>

                <div className="rounded-md border border-border/60 print:border-0">
                  <div className="px-3 py-2 border-b border-border/60 text-sm font-semibold print:border-0">Items</div>
                  <div className="p-3 space-y-2">
                    {(order as any)?.items?.map((i: any) => (
                      <div key={`${i.productId}-${i.selectedColor || ""}-${i.selectedSize || ""}`} className="flex justify-between gap-4">
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-foreground truncate">{i.name}</div>
                          <div className="text-xs text-muted-foreground truncate">
                            {i.productId}
                            {i.selectedColor ? ` • ${i.selectedColor}` : ""}
                            {i.selectedSize ? ` • ${i.selectedSize}` : ""}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-foreground">x{i.quantity}</div>
                          <div className="text-sm font-semibold text-foreground">${Number(i.price * i.quantity).toFixed(2)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-md border border-border/60 p-3 print:border-0">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-semibold text-foreground">${totals.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm mt-1">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="font-semibold text-foreground">${totals.shipping.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm mt-1">
                    <span className="text-muted-foreground">Tax</span>
                    <span className="font-semibold text-foreground">${totals.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-base mt-2">
                    <span className="font-bold text-foreground">Total</span>
                    <span className="font-bold text-foreground">${totals.total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="text-xs text-muted-foreground print:text-black">
                  Printed from your account dashboard.
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
