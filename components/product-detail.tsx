"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Star, Heart, Share2, Truck, ShieldCheck, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useCart } from "@/lib/cart-context"
import type { Product } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

interface ProductDetailProps {
  product: Product
}

export function ProductDetail({ product }: ProductDetailProps) {
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0])
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0])
  const [quantity, setQuantity] = useState(1)
  const { addItem } = useCart()
  const { toast } = useToast()

  const wishlistKey = "kt_wishlist"

  const [isWishlisted, setIsWishlisted] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(wishlistKey)
      const parsed = raw ? (JSON.parse(raw) as unknown) : []
      const ids = Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : []
      setIsWishlisted(ids.includes(product.id))
    } catch {
      setIsWishlisted(false)
    }
  }, [product.id])

  const handleAddToCart = () => {
    addItem(product, quantity, selectedColor, selectedSize)
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    })
  }

  const handleBuyNow = () => {
    addItem(product, quantity, selectedColor, selectedSize)
    window.location.href = "/cart"
  }

  const nextImage = () => {
    setSelectedImage((prev) => (prev + 1) % product.images.length)
  }

  const prevImage = () => {
    setSelectedImage((prev) => (prev - 1 + product.images.length) % product.images.length)
  }

  const toggleWishlist = () => {
    try {
      const raw = window.localStorage.getItem(wishlistKey)
      const parsed = raw ? (JSON.parse(raw) as unknown) : []
      const ids = Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : []

      const next = ids.includes(product.id) ? ids.filter((id) => id !== product.id) : [product.id, ...ids]
      window.localStorage.setItem(wishlistKey, JSON.stringify(next))
      const nextState = next.includes(product.id)
      setIsWishlisted(nextState)
      toast({
        title: nextState ? "Saved" : "Removed",
        description: nextState ? "Added to your wishlist (saved on this device)." : "Removed from your wishlist.",
      })
    } catch {
      toast({
        title: "Wishlist failed",
        description: "We couldn't update your wishlist. Please try again.",
      })
    }
  }

  const shareProduct = async () => {
    const url = typeof window !== "undefined" ? window.location.href : ""
    try {
      if (typeof navigator !== "undefined" && "share" in navigator) {
        await navigator.share({
          title: product.name,
          text: product.description,
          url,
        })
        return
      }

      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
        toast({ title: "Link copied", description: "Product link copied to clipboard." })
        return
      }

      toast({ title: "Share", description: "Sharing isn't available on this browser." })
    } catch {
      toast({ title: "Share failed", description: "Couldn't share this product right now." })
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square bg-muted rounded-lg overflow-hidden group">
            <Image
              src={product.images[selectedImage] || "/placeholder.jpg"}
              alt={`${product.name} - Image ${selectedImage + 1}`}
              fill
              className="object-cover"
              priority
            />
            {product.images.length > 1 && (
              <>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={prevImage}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={nextImage}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </>
            )}
            {product.originalPrice && (
              <div className="absolute top-4 left-4 bg-destructive text-destructive-foreground text-sm font-bold px-3 py-1 rounded">
                {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
              </div>
            )}
          </div>

          {/* Thumbnail Gallery */}
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`relative aspect-square bg-muted rounded overflow-hidden border-2 transition-all ${
                    selectedImage === index ? "border-primary" : "border-transparent hover:border-border"
                  }`}
                >
                  <Image
                    src={image || "/placeholder.jpg"}
                    alt={`Thumbnail ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm text-muted-foreground">{product.category}</span>
              {product.subcategory && (
                <>
                  <span className="text-muted-foreground">/</span>
                  <span className="text-sm text-muted-foreground">{product.subcategory}</span>
                </>
              )}
            </div>
            <h1 className="text-3xl font-bold mb-3 text-foreground text-balance">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < Math.floor(product.rating) ? "fill-accent text-accent" : "text-muted-foreground"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-medium">{product.rating.toFixed(1)}</span>
              <span className="text-sm text-muted-foreground">({product.reviewCount} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-3 mb-6">
              <span className="text-4xl font-bold text-foreground">${product.price.toFixed(2)}</span>
              {product.originalPrice && (
                <span className="text-xl text-muted-foreground line-through">${product.originalPrice.toFixed(2)}</span>
              )}
            </div>

            <p className="text-muted-foreground leading-relaxed">{product.description}</p>
          </div>

          {/* Color Selection */}
          {product.colors && product.colors.length > 0 && (
            <div>
              <label className="block text-sm font-semibold mb-3 text-foreground">
                Color: <span className="font-normal text-muted-foreground">{selectedColor}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <Button
                    key={color}
                    variant={selectedColor === color ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedColor(color)}
                  >
                    {color}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selection */}
          {product.sizes && product.sizes.length > 0 && (
            <div>
              <label className="block text-sm font-semibold mb-3 text-foreground">
                Size: <span className="font-normal text-muted-foreground">{selectedSize}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <Button
                    key={size}
                    variant={selectedSize === size ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedSize(size)}
                    className="min-w-[60px]"
                  >
                    {size}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div>
            <label className="block text-sm font-semibold mb-3 text-foreground">Quantity</label>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={!product.inStock}
              >
                -
              </Button>
              <span className="w-12 text-center font-semibold">{quantity}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(quantity + 1)}
                disabled={!product.inStock}
              >
                +
              </Button>
            </div>
          </div>

          {/* Stock Status */}
          <div>
            {product.inStock ? (
              <span className="text-sm text-green-600 font-medium">In Stock</span>
            ) : (
              <span className="text-sm text-destructive font-medium">Out of Stock</span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button onClick={handleAddToCart} className="flex-1" size="lg" disabled={!product.inStock}>
              Add to Cart
            </Button>
            <Button onClick={handleBuyNow} variant="default" className="flex-1" size="lg" disabled={!product.inStock}>
              Buy Now
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="shrink-0 bg-transparent"
              onClick={toggleWishlist}
              aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            >
              <Heart className={`h-5 w-5 ${isWishlisted ? "fill-primary text-primary" : ""}`} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="shrink-0 bg-transparent"
              onClick={shareProduct}
              aria-label="Share product"
            >
              <Share2 className="h-5 w-5" />
            </Button>
          </div>

          {/* Features */}
          <Card>
            <CardContent className="p-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center gap-3">
                  <Truck className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-semibold text-sm text-foreground">Fast Shipping</p>
                    <p className="text-xs text-muted-foreground">Free delivery on orders over $50</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-semibold text-sm text-foreground">Secure Payment</p>
                    <p className="text-xs text-muted-foreground">100% secure transaction</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <RotateCcw className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-semibold text-sm text-foreground">Easy Returns</p>
                    <p className="text-xs text-muted-foreground">30-day return policy</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Specifications */}
          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold mb-3 text-foreground">Specifications</h3>
                <dl className="space-y-2">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="flex justify-between text-sm">
                      <dt className="text-muted-foreground">{key}</dt>
                      <dd className="font-medium text-foreground">{value}</dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
