"use client"

import type React from "react"

import Link from "next/link"
import { useEffect, useState } from "react"
import { CreditCard, MapPin, Mail, ArrowLeft, ShieldCheck, MessageCircle, Landmark, Banknote } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCart } from "@/lib/cart-context"
import { useRouter } from "next/navigation"
import type { DeliveryArea, Order, PaymentMethod } from "@/lib/order"
import { saveOrder } from "@/lib/order-storage"
import { getMailtoLink, getWhatsAppLink, storeSettings } from "@/lib/store-settings"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"
import { createOrderInFirestore } from "@/lib/orders-firestore"

export default function CheckoutPage() {
  const { items, totalPrice, totalItems, clearCart } = useCart()
  const router = useRouter()
  const [isProcessing, setIsProcessing] = useState(false)
  const { toast } = useToast()
  const { user, loading } = useAuth()

  useEffect(() => {
    if (loading) return
    if (!user) {
      router.replace("/login?next=/checkout")
    }
  }, [loading, user, router])

  const [deliveryArea, setDeliveryArea] = useState<DeliveryArea>("bulawayo_cbd")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("ecocash")

  const shippingCost = deliveryArea === "bulawayo_cbd" ? 0 : deliveryArea === "bulawayo_township" ? 1 : 10
  const tax = 0
  const finalTotal = totalPrice + shippingCost + tax

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    country: "Zimbabwe",
  })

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

  const buildOrderMessage = (order: Order) => {
    const lines = order.items
      .map((i) => {
        const attrs = [i.selectedColor ? `Color: ${i.selectedColor}` : "", i.selectedSize ? `Size: ${i.selectedSize}` : ""]
          .filter(Boolean)
          .join(", ")
        return `- ${i.name} (${i.productId}) x${i.quantity} @ $${i.price.toFixed(2)}${attrs ? ` [${attrs}]` : ""}`
      })
      .join("\n")

    return (
      `New order: ${order.id}\n` +
      `Status: ${order.status}\n` +
      `Created: ${order.createdAt}\n\n` +
      `Payment method: ${getPaymentMethodLabel(order.paymentMethod)}\n` +
      `Delivery: ${getDeliveryAreaLabel(order.deliveryArea)}\n\n` +
      `Customer:\n` +
      `${order.customer.firstName} ${order.customer.lastName}\n` +
      `${order.customer.email}\n` +
      `${order.customer.phone}\n\n` +
      `Shipping address:\n` +
      `${order.customer.address}\n` +
      `${order.customer.city}, ${order.customer.state} ${order.customer.zip}\n` +
      `${order.customer.country}\n\n` +
      `Items:\n${lines}\n\n` +
      `Summary:\n` +
      `Subtotal: $${order.summary.subtotal.toFixed(2)}\n` +
      `Shipping: $${order.summary.shipping.toFixed(2)}\n` +
      `Tax: $${order.summary.tax.toFixed(2)}\n` +
      `Total: $${order.summary.total.toFixed(2)}\n\n` +
      `Payment instructions:\n${getPaymentInstructions(order.paymentMethod) || "(Not provided)"}\n\n` +
      `Store: ${storeSettings.siteUrl}`
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsProcessing(true)

    try {
      if (!user) {
        router.replace("/login?next=/checkout")
        return
      }

      const id = `KT-${Date.now().toString().slice(-8)}`
      const createdAt = new Date().toISOString()

      const order: Order = {
        id,
        createdAt,
        status: "pending",
        paymentMethod,
        deliveryArea,
        customer: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          zip: form.zip.trim(),
          country: form.country.trim(),
        },
        items: items.map((item) => ({
          productId: item.product.id,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          selectedColor: item.selectedColor,
          selectedSize: item.selectedSize,
        })),
        summary: {
          subtotal: totalPrice,
          shipping: shippingCost,
          tax,
          total: finalTotal,
        },
      }

      try {
        await createOrderInFirestore(order, user.uid)
      } catch {
        // Firestore write failed; still keep local backup
      }

      saveOrder(order)
      clearCart()
      router.push(`/order-confirmation?orderId=${encodeURIComponent(order.id)}`)
    } catch {
      toast({ title: "Checkout failed", description: "We couldn't create your order. Please try again." })
      setIsProcessing(false)
    }
  }

  const createOrderPreview = () => {
    const id = `KT-${Date.now().toString().slice(-8)}`
    const createdAt = new Date().toISOString()
    const order: Order = {
      id,
      createdAt,
      status: "pending",
      paymentMethod,
      deliveryArea,
      customer: {
        firstName: form.firstName.trim() || "",
        lastName: form.lastName.trim() || "",
        email: form.email.trim() || "",
        phone: form.phone.trim() || "",
        address: form.address.trim() || "",
        city: form.city.trim() || "",
        state: form.state.trim() || "",
        zip: form.zip.trim() || "",
        country: form.country.trim() || "",
      },
      items: items.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        selectedColor: item.selectedColor,
        selectedSize: item.selectedSize,
      })),
      summary: {
        subtotal: totalPrice,
        shipping: shippingCost,
        tax,
        total: finalTotal,
      },
    }
    return order
  }

  const submitViaWhatsApp = () => {
    const order = createOrderPreview()
    const body = buildOrderMessage(order)
    window.location.href = getWhatsAppLink(body)
  }

  const submitViaEmail = () => {
    const order = createOrderPreview()
    const body = buildOrderMessage(order)
    window.location.href = getMailtoLink(`Order request ${order.id}`, body)
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-2 text-foreground">No items in cart</h2>
            <p className="text-muted-foreground mb-6">Add some products to checkout</p>
            <Button asChild size="lg">
              <Link href="/">Start Shopping</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-8">
            <Link
              href="/cart"
              className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Cart
            </Link>
            <h1 className="text-4xl font-bold text-foreground">Checkout</h1>
            <p className="text-muted-foreground mt-2">Complete your purchase securely</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Checkout Form */}
              <div className="lg:col-span-2 space-y-6">
                {/* Contact Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Mail className="h-5 w-5" />
                      Contact Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">
                          First Name <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="firstName"
                          required
                          placeholder="John"
                          value={form.firstName}
                          onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">
                          Last Name <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="lastName"
                          required
                          placeholder="Doe"
                          value={form.lastName}
                          onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">
                        Email <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        required
                        placeholder="john.doe@example.com"
                        value={form.email}
                        onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">
                        Phone <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        required
                        placeholder={storeSettings.supportPhone}
                        value={form.phone}
                        onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Shipping Address */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      Shipping Address
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="deliveryArea">
                        Delivery Area <span className="text-destructive">*</span>
                      </Label>
                      <select
                        id="deliveryArea"
                        required
                        value={deliveryArea}
                        onChange={(e) => setDeliveryArea(e.target.value as DeliveryArea)}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                      >
                        <option value="bulawayo_cbd">Bulawayo CBD (Free)</option>
                        <option value="bulawayo_township">Bulawayo Townships ($1)</option>
                        <option value="outside_bulawayo">Outside Bulawayo ($10)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address">
                        Street Address <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="address"
                        required
                        placeholder="123 Grampsway Bulawayo Zimbabwe"
                        value={form.address}
                        onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city">
                          City <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="city"
                          required
                          placeholder="Bulawayo"
                          value={form.city}
                          onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="state">
                          State/Province <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="state"
                          required
                          placeholder="Bulawayo Province"
                          value={form.state}
                          onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="zip">
                          ZIP/Postal Code <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="zip"
                          required
                          placeholder="00000"
                          value={form.zip}
                          onChange={(e) => setForm((p) => ({ ...p, zip: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="country">
                          Country <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="country"
                          required
                          placeholder="Zimbabwe"
                          value={form.country}
                          onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Payment Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5" />
                      Payment Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="paymentMethod">
                        Payment Method <span className="text-destructive">*</span>
                      </Label>
                      <select
                        id="paymentMethod"
                        required
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                      >
                        <option value="ecocash">EcoCash</option>
                        <option value="innbucks">InnBucks</option>
                        <option value="bank">Bank Transfer</option>
                        <option value="mukuru">Mukuru</option>
                        <option value="cash">Cash</option>
                        <option value="cash_on_delivery">Cash on Delivery</option>
                        <option value="whatsapp">WhatsApp</option>
                        <option value="email">Email</option>
                      </select>
                    </div>

                    <div className="rounded border border-border bg-muted/30 p-3 text-sm text-muted-foreground whitespace-pre-wrap">
                      {getPaymentInstructions(paymentMethod) || "Payment details not configured yet."}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Button type="button" variant="outline" className="w-full bg-transparent" onClick={submitViaWhatsApp}>
                        Send Order on WhatsApp <MessageCircle className="ml-2 h-4 w-4" />
                      </Button>
                      <Button type="button" variant="outline" className="w-full bg-transparent" onClick={submitViaEmail}>
                        Send Order by Email <Mail className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground bg-primary/5 p-3 rounded">
                      <ShieldCheck className="h-5 w-5 text-primary" />
                      <span>
                        We will confirm your payment and delivery after receiving your order.
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <Card className="sticky top-24">
                  <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      {items.map((item, index) => (
                        <div key={`${item.product.id}-${index}`} className="flex justify-between text-sm">
                          <span className="text-muted-foreground line-clamp-1">
                            {item.product.name} x {item.quantity}
                          </span>
                          <span className="font-semibold text-foreground">
                            ${(item.product.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-border pt-4 space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="font-semibold text-foreground">${totalPrice.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Shipping</span>
                        <span className="font-semibold text-foreground">${shippingCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Tax</span>
                        <span className="font-semibold text-foreground">${tax.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-base">
                        <span className="font-bold text-foreground">Total</span>
                        <span className="font-bold text-foreground">${finalTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    <p className="text-xs text-center text-muted-foreground">
                      By completing this order, you agree to our Terms of Service and Privacy Policy
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Button type="submit" className="w-full mt-8" size="lg" disabled={isProcessing}>
              {isProcessing ? "Creating Order..." : "Place Order"}
            </Button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  )
}
