"use client"

import Link from "next/link"
import { CheckCircle, Package, Mail, Home } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { getLastOrderId, getOrderById } from "@/lib/order-storage"
import { getMailtoLink, getWhatsAppLink, storeSettings } from "@/lib/store-settings"
import type { DeliveryArea, PaymentMethod, Order } from "@/lib/order"
import { getOrderFromFirestore } from "@/lib/orders-firestore"

export function OrderConfirmationClient() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get("orderId")

  const getDeliveryAreaLabel = (area: DeliveryArea) => {
    if (area === "bulawayo_cbd") return "Bulawayo CBD (Free)"
    if (area === "bulawayo_township") return "Bulawayo Townships ($1)"
    return "Outside Bulawayo ($10)"
  }

  const getPaymentMethodLabel = (m: PaymentMethod) => {
    switch (m) {
      case "bank":
        return "Bank Transfer"
      case "ecocash":
        return "EcoCash"
      case "mukuru":
        return "Mukuru"
      case "innbucks":
        return "InnBucks"
      case "cash":
        return "Cash"
      case "cash_on_delivery":
        return "Cash on Delivery"
      case "whatsapp":
        return "WhatsApp"
      case "email":
        return "Email"
    }
  }

  const getPaymentInstructions = (m: PaymentMethod) => {
    if (m === "bank") return storeSettings.bankPaymentDetails
    if (m === "ecocash") return storeSettings.ecocashPaymentDetails
    if (m === "mukuru") return storeSettings.mukuruPaymentDetails
    if (m === "innbucks") return storeSettings.innbucksPaymentDetails
    if (m === "cash") return "Pay cash when collecting your order."
    if (m === "cash_on_delivery") return "Pay cash when your order is delivered."
    if (m === "whatsapp") return `Send this order on WhatsApp and we will confirm payment details.`
    return `Send this order by email and we will confirm payment details.`
  }

  const [order, setOrder] = useState<Order | null>(null)
  const [loadingOrder, setLoadingOrder] = useState(true)

  useEffect(() => {
    let active = true

    ;(async () => {
      setLoadingOrder(true)
      const id = orderId || getLastOrderId()
      if (!id) {
        if (active) {
          setOrder(null)
          setLoadingOrder(false)
        }
        return
      }

      try {
        const remote = await getOrderFromFirestore(id)
        if (remote && active) {
          setOrder(remote)
          setLoadingOrder(false)
          return
        }
      } catch {
        // ignore
      }

      const local = getOrderById(id)
      if (active) {
        setOrder(local)
        setLoadingOrder(false)
      }
    })()

    return () => {
      active = false
    }
  }, [orderId])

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
      `Order: ${order.id}\n` +
      `Created: ${order.createdAt}\n\n` +
      `Payment method: ${getPaymentMethodLabel(order.paymentMethod)}\n` +
      `Delivery: ${getDeliveryAreaLabel(order.deliveryArea)}\n\n` +
      `Customer:\n${order.customer.firstName} ${order.customer.lastName}\n${order.customer.email}\n${order.customer.phone}\n\n` +
      `Address:\n${order.customer.address}\n${order.customer.city}, ${order.customer.state} ${order.customer.zip}\n${order.customer.country}\n\n` +
      `Items:\n${lines}\n\n` +
      `Subtotal: $${order.summary.subtotal.toFixed(2)}\n` +
      `Shipping: $${order.summary.shipping.toFixed(2)}\n` +
      `Tax: $${order.summary.tax.toFixed(2)}\n` +
      `Total: $${order.summary.total.toFixed(2)}\n\n` +
      `Payment instructions:\n${getPaymentInstructions(order.paymentMethod) || "(Not provided)"}\n\n` +
      `Store: ${storeSettings.siteUrl}`
    )
  }, [order])

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-2xl mx-auto text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
          <CheckCircle className="h-12 w-12 text-green-600" />
        </div>

        <h1 className="text-4xl font-bold mb-4 text-foreground">Order Confirmed!</h1>
        <p className="text-lg text-muted-foreground mb-8">
          Thank you for your purchase. Your order has been received and is being processed.
        </p>

        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Order Number</p>
                <p className="text-2xl font-bold text-foreground">{order?.id || "—"}</p>
              </div>
              <div className="border-t border-border pt-4">
                {loadingOrder ? (
                  <p className="text-sm text-muted-foreground mb-2">Loading order details...</p>
                ) : order ? (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">
                      We saved your order on this device. Please complete payment using the selected method below.
                    </p>
                    <div className="rounded border border-border bg-muted/30 p-3 text-sm text-muted-foreground whitespace-pre-wrap">
                      <div className="font-semibold text-foreground mb-1">{getPaymentMethodLabel(order.paymentMethod)}</div>
                      {getPaymentInstructions(order.paymentMethod) || "Payment details not configured yet."}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Button asChild variant="outline" size="sm" className="bg-transparent">
                        <a href={getWhatsAppLink(message)} target="_blank" rel="noopener noreferrer">
                          Send on WhatsApp
                        </a>
                      </Button>
                      <Button asChild variant="outline" size="sm" className="bg-transparent">
                        <a href={getMailtoLink(`Order request ${order.id}`, message)}>Send by Email</a>
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground mb-2">We couldn't find your order details on this device.</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {order ? (
          <Card className="mb-8">
            <CardContent className="p-6">
              <h2 className="text-lg font-bold text-foreground mb-3">Order Details</h2>
              <div className="space-y-2 text-sm">
                {order.items.map((i) => (
                  <div key={`${i.productId}-${i.selectedColor}-${i.selectedSize}`} className="flex justify-between gap-4">
                    <span className="text-muted-foreground">
                      {i.name} x {i.quantity}
                      {i.selectedColor ? ` • ${i.selectedColor}` : ""}
                      {i.selectedSize ? ` • ${i.selectedSize}` : ""}
                    </span>
                    <span className="font-semibold text-foreground">${(i.price * i.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border mt-4 pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-semibold text-foreground">${order.summary.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-semibold text-foreground">${order.summary.shipping.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax</span>
                  <span className="font-semibold text-foreground">${order.summary.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-base">
                  <span className="font-bold text-foreground">Total</span>
                  <span className="font-bold text-foreground">${order.summary.total.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="flex flex-col items-center text-center p-4">
            <Package className="h-8 w-8 text-primary mb-3" />
            <h3 className="font-semibold mb-1 text-foreground">Processing</h3>
            <p className="text-sm text-muted-foreground">Your order is being prepared</p>
          </div>
          <div className="flex flex-col items-center text-center p-4">
            <Mail className="h-8 w-8 text-primary mb-3" />
            <h3 className="font-semibold mb-1 text-foreground">Email Sent</h3>
            <p className="text-sm text-muted-foreground">Check your inbox for details</p>
          </div>
          <div className="flex flex-col items-center text-center p-4">
            <Home className="h-8 w-8 text-primary mb-3" />
            <h3 className="font-semibold mb-1 text-foreground">Delivery</h3>
            <p className="text-sm text-muted-foreground">Expected within 3-7 business days</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg">
            <Link href="/">Continue Shopping</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/contact">Contact Support</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
