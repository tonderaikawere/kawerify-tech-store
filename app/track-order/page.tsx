"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getOrderById } from "@/lib/order-storage"

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("")
  const [submitted, setSubmitted] = useState<string | null>(null)

  const order = useMemo(() => {
    if (!submitted) return null
    return getOrderById(submitted)
  }, [submitted])

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-12 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Track Order</h1>
              <p className="text-muted-foreground mt-2">Enter your order ID (example: KT-XXXXXXXX).</p>
            </div>
            <Button asChild variant="outline" className="bg-transparent">
              <Link href="/contact">Need help?</Link>
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Lookup</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault()
                  setSubmitted(orderId.trim())
                }}
              >
                <div className="space-y-2">
                  <Label htmlFor="orderId">Order ID</Label>
                  <Input id="orderId" value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="KT-12345678" required />
                </div>
                <Button type="submit">Track</Button>
              </form>

              {submitted ? (
                <div className="mt-6 rounded-md border border-border bg-muted/30 p-4">
                  {order ? (
                    <div className="space-y-1 text-sm">
                      <div><span className="text-muted-foreground">Order:</span> <span className="text-foreground font-semibold">{order.id}</span></div>
                      <div><span className="text-muted-foreground">Status:</span> <span className="text-foreground">{order.status}</span></div>
                      <div><span className="text-muted-foreground">Created:</span> <span className="text-foreground">{order.createdAt}</span></div>
                      <div className="pt-2">
                        <Button asChild size="sm" variant="outline" className="bg-transparent">
                          <Link href={`/order-confirmation?orderId=${encodeURIComponent(order.id)}`}>Open order confirmation</Link>
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground">
                      We couldn’t find this order on this device. If you placed the order on another device, open the confirmation page there, or contact support.
                    </div>
                  )}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}
