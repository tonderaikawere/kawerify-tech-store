export interface Product {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  category: string
  subcategory?: string
  images: string[]
  rating: number
  reviewCount: number
  inStock: boolean
  colors?: string[]
  sizes?: string[]
  specifications?: Record<string, string>
  tags?: string[]
}

export interface CartItem {
  product: Product
  quantity: number
  selectedColor?: string
  selectedSize?: string
}

export interface Category {
  id: string
  name: string
  slug: string
  icon: string
  subcategories?: string[]
}
