"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { CartItem, Product } from "./types"
import { doc, serverTimestamp, setDoc } from "firebase/firestore"
import { firestore } from "@/lib/firebase"
import { useAuth } from "@/lib/auth-context"

interface CartContextType {
  items: CartItem[]
  addItem: (product: Product, quantity?: number, selectedColor?: string, selectedSize?: string) => void
  removeItem: (productId: string, selectedColor?: string, selectedSize?: string) => void
  updateQuantity: (productId: string, quantity: number, selectedColor?: string, selectedSize?: string) => void
  clearCart: () => void
  totalItems: number
  totalPrice: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const { user, isAdmin } = useAuth()

  const getItemKey = (productId: string, selectedColor?: string, selectedSize?: string) => {
    return `${productId}::${selectedColor || ""}::${selectedSize || ""}`
  }

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("cart")
    if (savedCart) {
      setItems(JSON.parse(savedCart))
    }
  }, [])

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(items))
  }, [items])

  // Persist a cart snapshot into Firestore for signed-in customers (admins excluded)
  useEffect(() => {
    if (!user) return
    if (isAdmin) return

    let cancelled = false
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
    const totalPrice = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

    const safeItems = items.map((i) => ({
      product: {
        id: i.product.id,
        name: i.product.name,
        description: i.product.description,
        price: i.product.price,
        originalPrice: i.product.originalPrice,
        category: i.product.category,
        subcategory: i.product.subcategory,
        images: Array.isArray(i.product.images) ? i.product.images : [],
        rating: i.product.rating,
        reviewCount: i.product.reviewCount,
        inStock: i.product.inStock,
        colors: i.product.colors,
        sizes: i.product.sizes,
        specifications: i.product.specifications,
        tags: i.product.tags,
      } as Product,
      quantity: i.quantity,
      selectedColor: i.selectedColor || null,
      selectedSize: i.selectedSize || null,
    }))

    ;(async () => {
      try {
        // light throttle
        await new Promise((r) => setTimeout(r, 300))
        if (cancelled) return

        await setDoc(
          doc(firestore, "clients", user.uid),
          {
            cart: {
              items: safeItems,
              totalItems,
              totalPrice,
              updatedAt: new Date().toISOString(),
              updatedAtServer: serverTimestamp(),
            },
          },
          { merge: true },
        )
      } catch {
        // ignore
      }
    })()

    return () => {
      cancelled = true
    }
  }, [items, user, isAdmin])

  const addItem = (product: Product, quantity = 1, selectedColor?: string, selectedSize?: string) => {
    setItems((prev) => {
      const nextKey = getItemKey(product.id, selectedColor, selectedSize)
      const existingIndex = prev.findIndex((item) => getItemKey(item.product.id, item.selectedColor, item.selectedSize) === nextKey)

      if (existingIndex > -1) {
        const updated = [...prev]
        updated[existingIndex].quantity += quantity
        return updated
      }

      return [...prev, { product, quantity, selectedColor, selectedSize }]
    })
  }

  const removeItem = (productId: string, selectedColor?: string, selectedSize?: string) => {
    const key = getItemKey(productId, selectedColor, selectedSize)
    setItems((prev) => prev.filter((item) => getItemKey(item.product.id, item.selectedColor, item.selectedSize) !== key))
  }

  const updateQuantity = (productId: string, quantity: number, selectedColor?: string, selectedSize?: string) => {
    if (quantity <= 0) {
      removeItem(productId, selectedColor, selectedSize)
      return
    }

    const key = getItemKey(productId, selectedColor, selectedSize)

    setItems((prev) =>
      prev.map((item) =>
        getItemKey(item.product.id, item.selectedColor, item.selectedSize) === key ? { ...item, quantity } : item,
      ),
    )
  }

  const clearCart = () => {
    setItems([])
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart must be used within CartProvider")
  }
  return context
}
