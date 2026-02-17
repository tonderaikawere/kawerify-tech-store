"use client"

import Link from "next/link"
import Image from "next/image"
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useCart } from "@/lib/cart-context"

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice, totalItems } = useCart()

  if (items.length === 0) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center py-12">
            <ShoppingBag className="h-24 w-24 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-2xl font-bold mb-2 text-foreground">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6">Add some products to get started</p>
            <Button asChild size="lg">
              <Link href="/">
                Continue Shopping <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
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
            <h1 className="text-4xl font-bold text-foreground">Shopping Cart</h1>
            <p className="text-muted-foreground mt-2">{totalItems} items in your cart</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item, index) => (
                <Card key={`${item.product.id}-${item.selectedColor}-${item.selectedSize}-${index}`}>
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      {/* Product Image */}
                      <Link
                        href={`/product/${item.product.id}`}
                        className="relative w-24 h-24 bg-muted rounded overflow-hidden shrink-0"
                      >
                        <Image
                          src={item.product.images[0] || "/placeholder.svg"}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                        />
                      </Link>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <Link href={`/product/${item.product.id}`}>
                          <h3 className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-2 text-balance">
                            {item.product.name}
                          </h3>
                        </Link>
                        <div className="flex flex-wrap gap-2 mt-2 text-sm text-muted-foreground">
                          {item.selectedColor && (
                            <span className="bg-muted px-2 py-1 rounded">Color: {item.selectedColor}</span>
                          )}
                          {item.selectedSize && (
                            <span className="bg-muted px-2 py-1 rounded">Size: {item.selectedSize}</span>
                          )}
                        </div>

                        {/* Mobile Price and Actions */}
                        <div className="flex items-center justify-between mt-3 lg:hidden">
                          <span className="font-bold text-lg text-foreground">
                            ${(item.product.price * item.quantity).toFixed(2)}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(item.product.id, item.selectedColor, item.selectedSize)}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        {/* Quantity Controls - Mobile */}
                        <div className="flex items-center gap-3 mt-3 lg:hidden">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 bg-transparent"
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.selectedColor, item.selectedSize)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-12 text-center font-semibold">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 bg-transparent"
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.selectedColor, item.selectedSize)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>

                      {/* Desktop Quantity and Price */}
                      <div className="hidden lg:flex items-center gap-6">
                        <div className="flex items-center gap-3">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 bg-transparent"
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.selectedColor, item.selectedSize)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-12 text-center font-semibold">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 bg-transparent"
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.selectedColor, item.selectedSize)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>

                        <div className="flex flex-col items-end gap-2 min-w-[120px]">
                          <span className="font-bold text-lg text-foreground">
                            ${(item.product.price * item.quantity).toFixed(2)}
                          </span>
                          <span className="text-sm text-muted-foreground">${item.product.price.toFixed(2)} each</span>
                        </div>

                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeItem(item.product.id, item.selectedColor, item.selectedSize)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold mb-4 text-foreground">Order Summary</h2>

                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal ({totalItems} items)</span>
                      <span className="font-semibold text-foreground">${totalPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="font-semibold text-green-600">
                        {totalPrice >= 50 ? "FREE" : `$${(10).toFixed(2)}`}
                      </span>
                    </div>
                    {totalPrice < 50 && (
                      <p className="text-xs text-muted-foreground">
                        Add ${(50 - totalPrice).toFixed(2)} more for free shipping
                      </p>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tax</span>
                      <span className="font-semibold text-foreground">${(totalPrice * 0.1).toFixed(2)}</span>
                    </div>
                    <div className="border-t border-border pt-3 mt-3">
                      <div className="flex justify-between">
                        <span className="font-bold text-lg text-foreground">Total</span>
                        <span className="font-bold text-2xl text-foreground">
                          ${(totalPrice + (totalPrice >= 50 ? 0 : 10) + totalPrice * 0.1).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Button asChild className="w-full mb-3" size="lg">
                    <Link href="/checkout">
                      Proceed to Checkout <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>

                  <Button asChild variant="outline" className="w-full bg-transparent">
                    <Link href="/">Continue Shopping</Link>
                  </Button>

                  <div className="mt-6 pt-6 border-t border-border">
                    <h3 className="font-semibold text-sm mb-3 text-foreground">We Accept</h3>
                    <div className="flex gap-2 flex-wrap">
                      <div className="bg-muted px-3 py-2 rounded text-xs font-medium">Visa</div>
                      <div className="bg-muted px-3 py-2 rounded text-xs font-medium">Mastercard</div>
                      <div className="bg-muted px-3 py-2 rounded text-xs font-medium">PayPal</div>
                      <div className="bg-muted px-3 py-2 rounded text-xs font-medium">Apple Pay</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
