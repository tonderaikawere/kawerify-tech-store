"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context"
import { useToast } from "@/hooks/use-toast"
import type { Order } from "@/lib/order"
import { getOrderFromFirestore, updateOrderAdminFields } from "@/lib/orders-firestore"
import { getMailtoLink, getWhatsAppLink, storeSettings } from "@/lib/store-settings"

type FollowUp = {
  at: string
  byUid: string
  note: string
}

export function AdminOrderViewClient() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get("orderId")

  const { user, loading, isAdmin } = useAuth()
  const { toast } = useToast()

  const state = useMemo(() => {
    if (loading) return "loading"
    if (!user) return "signed_out"
    if (!isAdmin) return "forbidden"
    return "ok"
  }, [loading, user, isAdmin])

  const [loadingOrder, setLoadingOrder] = useState(false)
  const [order, setOrder] = useState<(Order & { userId?: string; followUps?: FollowUp[] }) | null>(null)

  const [status, setStatus] = useState<Order["status"]>("pending")
  const [note, setNote] = useState("")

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
        if (o?.status) setStatus(o.status)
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

  const onSave = async () => {
    if (state !== "ok") return
    if (!orderId) return

    const followUps: FollowUp[] = note.trim()
      ? [{ at: new Date().toISOString(), byUid: user!.uid, note: note.trim() }]
      : []

    try {
      await updateOrderAdminFields(orderId, {
        status,
        followUps,
      })
      toast({ title: "Saved", description: "Order updated." })
      setNote("")

      const refreshed = await getOrderFromFirestore(orderId)
      setOrder(refreshed)
    } catch {
      toast({ title: "Failed", description: "Could not update order." })
    }
  }

  const message = useMemo(() => {
    if (!order) return ""
    const lines = order.items
      .map((i) => {
        const attrs = [i.selectedColor ? `Color: ${i.selectedColor}` : "", i.selectedSize ? `Size: ${i.selectedSize}` : ""]
          .filter(Boolean)
          .join(", ")
        return `- ${i.name} (${i.productId}) x${i.quantity} @ $${i.price.toFixed(2)}${attrs ? ` [${attrs}]` : ""}`
      })
      .join("\n")

    return (
      `KawerifyTech order: ${order.id}\n` +
      `Customer: ${order.customer.firstName} ${order.customer.lastName}\n` +
      `Phone: ${order.customer.phone}\n` +
      `Email: ${order.customer.email}\n\n` +
      `Items:\n${lines}\n\n` +
      `Total: $${order.summary.total.toFixed(2)}\n` +
      `Status: ${order.status}\n\n` +
      `Store: ${storeSettings.siteUrl}`
    )
  }, [order])

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Order</h1>
          <p className="text-muted-foreground mt-2">View and manage an order.</p>
        </div>
        <Button asChild variant="outline" className="bg-transparent">
          <Link href="/admin/orders">Back</Link>
        </Button>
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
                <Link href={`/login?next=${encodeURIComponent(`/admin/orders/view?orderId=${orderId ?? ""}`)}`}>Go to login</Link>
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
        <div className="mt-10 space-y-6">
          {!orderId ? (
            <Card>
              <CardHeader>
                <CardTitle>Missing orderId</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Open this page from the orders list.</p>
              </CardContent>
            </Card>
          ) : loadingOrder ? (
            <div className="text-muted-foreground">Loading order...</div>
          ) : !order ? (
            <Card>
              <CardHeader>
                <CardTitle>Order not found</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">No order with ID: {orderId}</p>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm">
                    <div className="font-semibold text-foreground">{order.id}</div>
                    <div className="text-muted-foreground">Placed: {order.createdAt}</div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Total: <span className="font-bold text-foreground">${order.summary.total.toFixed(2)}</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded border border-border p-3">
                      <div className="font-semibold text-foreground mb-1">Customer</div>
                      <div className="text-sm text-muted-foreground">
                        {order.customer.firstName} {order.customer.lastName}
                        <br />
                        {order.customer.phone}
                        <br />
                        {order.customer.email}
                      </div>
                    </div>
                    <div className="rounded border border-border p-3">
                      <div className="font-semibold text-foreground mb-1">Shipping</div>
                      <div className="text-sm text-muted-foreground">
                        {order.customer.address}
                        <br />
                        {order.customer.city}, {order.customer.state}
                        <br />
                        {order.customer.country}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline" className="bg-transparent">
                      <Link href={getWhatsAppLink(message)}>WhatsApp customer</Link>
                    </Button>
                    <Button asChild variant="outline" className="bg-transparent">
                      <Link href={getMailtoLink({ subject: `Order ${order.id}`, body: message })}>Email customer</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Items</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {order.items.map((i) => (
                      <div key={`${i.productId}-${i.selectedColor ?? ""}-${i.selectedSize ?? ""}`} className="flex justify-between gap-4 border-b border-border pb-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-foreground truncate">{i.name}</div>
                          <div className="text-xs text-muted-foreground truncate">
                            {i.productId}
                            {i.selectedColor ? ` • ${i.selectedColor}` : ""}
                            {i.selectedSize ? ` • ${i.selectedSize}` : ""}
                          </div>
                        </div>
                        <div className="text-right text-sm">
                          <div className="text-foreground">x{i.quantity}</div>
                          <div className="text-muted-foreground">${(i.price * i.quantity).toFixed(2)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Admin Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <select
                      id="status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="pending">pending</option>
                      <option value="paid">paid</option>
                      <option value="processing">processing</option>
                      <option value="shipped">shipped</option>
                      <option value="delivered">delivered</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="note">Follow-up note (optional)</Label>
                    <Textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} />
                  </div>

                  <Button onClick={onSave}>Save</Button>

                  <div className="pt-2">
                    <div className="font-semibold text-foreground mb-2">Follow-ups</div>
                    {order.followUps && order.followUps.length > 0 ? (
                      <div className="space-y-2">
                        {order.followUps.map((f, idx) => (
                          <div key={`${f.at}-${idx}`} className="rounded border border-border p-3">
                            <div className="text-xs text-muted-foreground">{f.at} • {f.byUid}</div>
                            <div className="text-sm text-foreground whitespace-pre-wrap mt-1">{f.note}</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground">No follow-ups yet.</div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      ) : null}
    </div>
  )
}
