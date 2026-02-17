import type { Product, Category } from "./types"
import catalog from "@/data/catalog.json"

export const categories: Category[] = (catalog as unknown as { categories: Category[] }).categories

export const products: Product[] = (
  catalog as unknown as {
    products: Product[]
  }
).products

const legacyProducts: Product[] = [
  // Clothing
  {
    id: "CL001",
    name: "Premium Cotton T-Shirt",
    description:
      "Soft, breathable cotton t-shirt perfect for everyday wear. Features a classic crew neck and comfortable fit.",
    price: 24.99,
    originalPrice: 34.99,
    category: "Clothing",
    subcategory: "Men",
    images: [
      "/premium-white-cotton-t-shirt-front-view.jpg",
      "/premium-white-cotton-t-shirt-back-view.jpg",
      "/premium-white-cotton-t-shirt-detail.jpg",
      "/premium-white-cotton-t-shirt-lifestyle.jpg",
    ],
    rating: 4.5,
    reviewCount: 342,
    inStock: true,
    colors: ["White", "Black", "Navy", "Gray"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    tags: ["bestseller", "new arrival"],
  },
  {
    id: "CL002",
    name: "Women's Summer Dress",
    description: "Elegant floral print dress with flowing design. Perfect for summer occasions and casual outings.",
    price: 45.99,
    originalPrice: 65.99,
    category: "Clothing",
    subcategory: "Women",
    images: [
      "/floral-summer-dress-front-view.jpg",
      "/floral-summer-dress-side-view.jpg",
      "/floral-summer-dress-detail-pattern.jpg",
      "/woman-wearing-floral-summer-dress.jpg",
    ],
    rating: 4.7,
    reviewCount: 189,
    inStock: true,
    colors: ["Floral Blue", "Floral Pink", "Solid Black"],
    sizes: ["XS", "S", "M", "L", "XL"],
    tags: ["trending", "summer collection"],
  },
  {
    id: "CL003",
    name: "Kids Denim Jacket",
    description: "Stylish denim jacket for kids with comfortable fit and durable construction. Perfect for layering.",
    price: 32.99,
    category: "Clothing",
    subcategory: "Kids",
    images: [
      "/kids-blue-denim-jacket-front.jpg",
      "/kids-blue-denim-jacket-back.jpg",
      "/kids-blue-denim-jacket-buttons-detail.jpg",
      "/child-wearing-denim-jacket-outdoor.jpg",
    ],
    rating: 4.3,
    reviewCount: 95,
    inStock: true,
    colors: ["Light Blue", "Dark Blue"],
    sizes: ["4-5Y", "6-7Y", "8-9Y", "10-11Y", "12-13Y"],
    tags: ["kids fashion"],
  },

  // Shoes
  {
    id: "SH001",
    name: "Classic Running Sneakers",
    description:
      "Lightweight everyday sneakers with cushioned sole for comfort. Designed for casual wear and light workouts.",
    price: 59.99,
    originalPrice: 79.99,
    category: "Clothing",
    subcategory: "Shoes",
    images: ["/placeholder.jpg", "/placeholder.jpg", "/placeholder.jpg", "/placeholder.jpg"],
    rating: 4.6,
    reviewCount: 284,
    inStock: true,
    colors: ["Black", "White", "Gray"],
    sizes: ["6", "7", "8", "9", "10", "11", "12"],
    tags: ["trending"],
  },
  {
    id: "SH002",
    name: "Women's Casual Flats",
    description: "Comfortable slip-on flats for daily wear with soft lining and flexible sole.",
    price: 39.99,
    category: "Clothing",
    subcategory: "Shoes",
    images: ["/placeholder.jpg", "/placeholder.jpg", "/placeholder.jpg", "/placeholder.jpg"],
    rating: 4.4,
    reviewCount: 167,
    inStock: true,
    colors: ["Black", "Nude", "Brown"],
    sizes: ["5", "6", "7", "8", "9", "10"],
    tags: ["new arrival"],
  },
  {
    id: "SH003",
    name: "Kids Sport Trainers",
    description: "Durable kids trainers with easy fit and grippy outsole for play and sports activities.",
    price: 29.99,
    category: "Clothing",
    subcategory: "Shoes",
    images: ["/placeholder.jpg", "/placeholder.jpg", "/placeholder.jpg", "/placeholder.jpg"],
    rating: 4.5,
    reviewCount: 121,
    inStock: true,
    colors: ["Blue", "Red", "Black"],
    sizes: ["1", "2", "3", "4", "5", "6"],
    tags: ["kids fashion"],
  },

  // Jewelry
  {
    id: "JW001",
    name: "Gold Plated Necklace",
    description: "Elegant 18K gold plated necklace with intricate design. Hypoallergenic and tarnish resistant.",
    price: 39.99,
    originalPrice: 59.99,
    category: "Jewelry",
    subcategory: "Necklaces",
    images: [
      "/gold-plated-necklace-chain-close-up.jpg",
      "/gold-plated-necklace-pendant-detail.jpg",
      "/gold-plated-necklace-on-display.jpg",
      "/placeholder.jpg",
    ],
    rating: 4.8,
    reviewCount: 267,
    inStock: true,
    specifications: {
      Material: "18K Gold Plated",
      "Chain Length": "18 inches",
      "Clasp Type": "Lobster Claw",
    },
    tags: ["bestseller", "gift idea"],
  },
  {
    id: "JW002",
    name: "Diamond Crystal Ring",
    description:
      "Beautiful ring featuring high-quality crystal stones. Perfect for special occasions or daily elegance.",
    price: 29.99,
    category: "Jewelry",
    subcategory: "Rings",
    images: [
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
    ],
    rating: 4.6,
    reviewCount: 198,
    inStock: true,
    sizes: ["6", "7", "8", "9", "10"],
    tags: ["trending"],
  },
  {
    id: "JW003",
    name: "Sterling Silver Earrings",
    description: "Elegant sterling silver drop earrings with cubic zirconia stones. Comfortable for all-day wear.",
    price: 24.99,
    category: "Jewelry",
    subcategory: "Earrings",
    images: [
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
    ],
    rating: 4.5,
    reviewCount: 145,
    inStock: true,
    specifications: {
      Material: "925 Sterling Silver",
      Stone: "Cubic Zirconia",
      Length: "1.5 inches",
    },
    tags: ["new arrival"],
  },

  // Gadgets
  {
    id: "GD001",
    name: "Wireless Bluetooth Earbuds",
    description:
      "Premium wireless earbuds with active noise cancellation and 24-hour battery life. Crystal clear sound quality.",
    price: 79.99,
    originalPrice: 129.99,
    category: "Gadgets",
    subcategory: "Accessories",
    images: [
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
    ],
    rating: 4.7,
    reviewCount: 523,
    inStock: true,
    colors: ["Black", "White", "Rose Gold"],
    specifications: {
      "Battery Life": "24 hours",
      Bluetooth: "5.3",
      "Water Resistance": "IPX7",
      "Noise Cancellation": "Active",
    },
    tags: ["bestseller", "trending"],
  },
  {
    id: "GD002",
    name: "Smart Watch Fitness Tracker",
    description:
      "Advanced fitness tracker with heart rate monitor, sleep tracking, and 50+ sport modes. Water resistant design.",
    price: 89.99,
    originalPrice: 149.99,
    category: "Gadgets",
    subcategory: "Accessories",
    images: [
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
    ],
    rating: 4.6,
    reviewCount: 412,
    inStock: true,
    colors: ["Black", "Silver", "Gold"],
    specifications: {
      Display: '1.4" AMOLED',
      Battery: "7 days",
      "Water Resistance": "5ATM",
      Sensors: "Heart Rate, SpO2, GPS",
    },
    tags: ["bestseller"],
  },
  {
    id: "GD003",
    name: "Portable Power Bank 20000mAh",
    description:
      "High-capacity power bank with fast charging support. Charge multiple devices simultaneously with 3 USB ports.",
    price: 34.99,
    category: "Gadgets",
    subcategory: "Accessories",
    images: [
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
    ],
    rating: 4.4,
    reviewCount: 289,
    inStock: true,
    colors: ["Black", "White", "Blue"],
    specifications: {
      Capacity: "20000mAh",
      Input: "USB-C 18W",
      Output: "3x USB (total 18W)",
      "Fast Charge": "Yes",
    },
    tags: ["new arrival"],
  },
  {
    id: "GD004",
    name: "Smart Home Security Camera",
    description:
      "1080p HD security camera with night vision, two-way audio, and motion detection. Compatible with Alexa and Google Home.",
    price: 49.99,
    category: "Gadgets",
    subcategory: "Smart Home",
    images: [
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
    ],
    rating: 4.5,
    reviewCount: 334,
    inStock: true,
    colors: ["White", "Black"],
    specifications: {
      Resolution: "1080p Full HD",
      "Night Vision": "Yes",
      "Field of View": "110°",
      Storage: "Cloud & SD Card",
    },
    tags: ["trending"],
  },

  // Toys
  {
    id: "TY001",
    name: "Educational Building Blocks Set",
    description:
      "Creative building blocks set with 500+ pieces. Develops problem-solving skills and creativity for kids ages 3+.",
    price: 29.99,
    category: "Toys",
    subcategory: "Educational",
    images: [
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
    ],
    rating: 4.8,
    reviewCount: 456,
    inStock: true,
    specifications: {
      Pieces: "500+",
      Age: "3+",
      Material: "BPA-Free Plastic",
      Safety: "CE Certified",
    },
    tags: ["bestseller", "educational"],
  },
  {
    id: "TY002",
    name: "Remote Control Racing Car",
    description:
      "High-speed RC car with 2.4GHz remote control. Features LED lights and durable construction for indoor and outdoor use.",
    price: 39.99,
    originalPrice: 59.99,
    category: "Toys",
    subcategory: "Action Figures",
    images: [
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
    ],
    rating: 4.6,
    reviewCount: 278,
    inStock: true,
    colors: ["Red", "Blue", "Green"],
    specifications: {
      Speed: "15 km/h",
      Battery: "Rechargeable",
      Range: "30 meters",
      Age: "6+",
    },
    tags: ["trending"],
  },
  {
    id: "TY003",
    name: "Fashion Doll Playset",
    description:
      "Complete doll playset with accessories, clothing, and furniture. Encourages imaginative play and storytelling.",
    price: 34.99,
    category: "Toys",
    subcategory: "Dolls",
    images: [
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
    ],
    rating: 4.7,
    reviewCount: 312,
    inStock: true,
    specifications: {
      Height: "12 inches",
      Includes: "Doll, 5 outfits, accessories",
      Age: "3+",
      Material: "Safe Plastic",
    },
    tags: ["new arrival"],
  },

  // Electronics
  {
    id: "EL001",
    name: "Wireless Gaming Mouse",
    description:
      "Professional gaming mouse with 16000 DPI sensor, RGB lighting, and programmable buttons. Ultra-low latency.",
    price: 54.99,
    originalPrice: 79.99,
    category: "Electronics",
    subcategory: "Gaming",
    images: [
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
    ],
    rating: 4.7,
    reviewCount: 567,
    inStock: true,
    colors: ["Black", "White"],
    specifications: {
      DPI: "16000",
      Buttons: "8 Programmable",
      Battery: "70 hours",
      RGB: "Yes",
    },
    tags: ["bestseller", "gaming"],
  },
  {
    id: "EL002",
    name: "USB Condenser Microphone",
    description:
      "Professional USB microphone for streaming, podcasting, and recording. Plug-and-play with cardioid pickup pattern.",
    price: 69.99,
    category: "Electronics",
    subcategory: "Audio",
    images: [
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
    ],
    rating: 4.6,
    reviewCount: 423,
    inStock: true,
    specifications: {
      Type: "Condenser",
      Pattern: "Cardioid",
      Connection: "USB",
      "Sample Rate": "48kHz/16bit",
    },
    tags: ["trending", "creator tools"],
  },

  // Home & Living
  {
    id: "HL001",
    name: "Modern LED Desk Lamp",
    description:
      "Adjustable LED desk lamp with touch controls and multiple brightness levels. Energy-efficient and eye-caring design.",
    price: 32.99,
    category: "Home & Living",
    subcategory: "Decor",
    images: [
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
    ],
    rating: 4.5,
    reviewCount: 234,
    inStock: true,
    colors: ["White", "Black", "Silver"],
    specifications: {
      Power: "12W LED",
      Brightness: "5 levels",
      "Color Temperature": "3000K-6000K",
      Control: "Touch",
    },
    tags: ["bestseller"],
  },
  {
    id: "HL002",
    name: "Memory Foam Pillow Set",
    description:
      "Premium memory foam pillows with cooling gel technology. Hypoallergenic cover and adjustable loft for perfect comfort.",
    price: 44.99,
    originalPrice: 69.99,
    category: "Home & Living",
    subcategory: "Bedding",
    images: [
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
    ],
    rating: 4.8,
    reviewCount: 389,
    inStock: true,
    specifications: {
      Size: "Queen (2 pack)",
      Fill: "Memory Foam",
      Cover: "Bamboo Fiber",
      Care: "Machine Washable Cover",
    },
    tags: ["bestseller", "comfort"],
  },
  {
    id: "BK001",
    name: "Digital Transformation in Africa",
    description:
      "A comprehensive guide to implementing digital solutions in African businesses. Written by T. Sibanda, founder of Kawerify Tech, sharing insights from 500+ successful projects.",
    price: 34.99,
    originalPrice: 49.99,
    category: "Books",
    subcategory: "Technology",
    images: [
      "/book-cover-digital-transformation-africa.jpg",
      "/book-pages-open.jpg",
      "/digital-transformation-book-back-cover.jpg",
      "/person-reading-business-book.jpg",
    ],
    rating: 4.9,
    reviewCount: 187,
    inStock: true,
    specifications: {
      Author: "T. Sibanda",
      Pages: "342",
      Format: "Hardcover & eBook",
      Publisher: "Kawerify Tech Publishing",
      Language: "English",
      ISBN: "978-0-123456-78-9",
    },
    tags: ["bestseller", "kawerify tech author"],
  },
  {
    id: "BK002",
    name: "French Made Easy: A Practical Guide",
    description:
      "Learn French the practical way with this comprehensive guide by Mr. I. Phiri, experienced French instructor. Includes exercises, audio resources, and cultural insights.",
    price: 29.99,
    category: "Books",
    subcategory: "Education",
    images: [
      "/french-language-learning-book-cover.jpg",
      "/language-book-with-exercises.jpg",
      "/french-vocabulary-pages.jpg",
      "/student-studying-french-book.jpg",
    ],
    rating: 4.8,
    reviewCount: 234,
    inStock: true,
    specifications: {
      Author: "I. Phiri",
      Pages: "278",
      Format: "Paperback & eBook",
      Publisher: "Kawerify Tech Publishing",
      Language: "English & French",
      ISBN: "978-0-234567-89-0",
    },
    tags: ["educational", "kawerify tech author", "new arrival"],
  },
  {
    id: "BK003",
    name: "Building Sustainable Tech Businesses",
    description:
      "Discover the secrets to building and scaling technology businesses in emerging markets. Learn from real case studies and proven strategies from Kawerify Tech's journey.",
    price: 39.99,
    originalPrice: 54.99,
    category: "Books",
    subcategory: "Business",
    images: [
      "/business-strategy-book-cover.png",
      "/business-book-with-graphs.jpg",
      "/entrepreneurship-book-pages.jpg",
      "/entrepreneur-reading-business-book.jpg",
    ],
    rating: 4.7,
    reviewCount: 156,
    inStock: true,
    specifications: {
      Author: "S. Sibanda & Kawerify Team",
      Pages: "298",
      Format: "Hardcover & eBook",
      Publisher: "Kawerify Tech Publishing",
      Language: "English",
      ISBN: "978-0-345678-90-1",
    },
    tags: ["trending", "kawerify tech author"],
  },
  {
    id: "BK004",
    name: "The Software Development Handbook",
    description:
      "A practical guide to modern software development practices, from custom web apps to mobile solutions. Perfect for developers and tech entrepreneurs.",
    price: 44.99,
    category: "Books",
    subcategory: "Technology",
    images: [
      "/software-development-handbook-cover.jpg",
      "/coding-book-with-examples.jpg",
      "/programming-book-pages.jpg",
      "/developer-reading-technical-book.jpg",
    ],
    rating: 4.9,
    reviewCount: 421,
    inStock: true,
    specifications: {
      Author: "Kawerify Tech Development Team",
      Pages: "512",
      Format: "Hardcover & eBook",
      Publisher: "Kawerify Tech Publishing",
      Language: "English",
      ISBN: "978-0-456789-01-2",
    },
    tags: ["bestseller", "kawerify tech author", "technical"],
  },
  {
    id: "BK005",
    name: "Digital Marketing Strategies for Africa",
    description:
      "Master digital marketing in the African context. Learn SEO, social media, paid ads, and analytics from experts who've delivered measurable results for 500+ clients.",
    price: 32.99,
    category: "Books",
    subcategory: "Business",
    images: [
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
      "/placeholder.jpg",
    ],
    rating: 4.6,
    reviewCount: 298,
    inStock: true,
    specifications: {
      Author: "S. Sibanda",
      Pages: "324",
      Format: "Paperback & eBook",
      Publisher: "Kawerify Tech Publishing",
      Language: "English",
      ISBN: "978-0-567890-12-3",
    },
    tags: ["trending", "kawerify tech author"],
  },
]

const categoryImagePools: Record<string, string[]> = {
  Clothing: [
    "/premium-white-cotton-t-shirt-front-view.jpg",
    "/premium-white-cotton-t-shirt-back-view.jpg",
    "/floral-summer-dress-front-view.jpg",
    "/kids-blue-denim-jacket-front.jpg",
    "/woman-wearing-floral-summer-dress.jpg",
  ],
  Jewelry: [
    "/gold-plated-necklace-chain-close-up.jpg",
    "/gold-plated-necklace-pendant-detail.jpg",
    "/gold-plated-necklace-on-display.jpg",
  ],
  Gadgets: [
    "/business-strategy-book-cover.png",
    "/business-book-with-graphs.jpg",
    "/coding-book-with-examples.jpg",
  ],
  Toys: [
    "/child-wearing-denim-jacket-outdoor.jpg",
    "/kids-blue-denim-jacket-front.jpg",
    "/kids-blue-denim-jacket-buttons-detail.jpg",
  ],
  Electronics: [
    "/coding-book-with-examples.jpg",
    "/programming-book-pages.jpg",
    "/developer-reading-technical-book.jpg",
  ],
  "Home & Living": [
    "/book-pages-open.jpg",
    "/person-reading-business-book.jpg",
    "/business-book-with-graphs.jpg",
  ],
  Books: [
    "/book-cover-digital-transformation-africa.jpg",
    "/software-development-handbook-cover.jpg",
    "/business-strategy-book-cover.png",
    "/french-language-learning-book-cover.jpg",
  ],
}

const subcategoryImagePools: Record<string, string[]> = {
  Shoes: [
    "/premium-white-cotton-t-shirt-lifestyle.jpg",
    "/floral-summer-dress-side-view.jpg",
    "/kids-blue-denim-jacket-back.jpg",
    "/child-wearing-denim-jacket-outdoor.jpg",
  ],
}

function normalizeImages(product: Product): string[] {
  const pool = subcategoryImagePools[product.subcategory || ""] || categoryImagePools[product.category] || []
  const validPool = pool.length > 0 ? pool : ["/book-pages-open.jpg", "/person-reading-business-book.jpg"]
  const existing = (product.images || []).filter(Boolean)

  const hasPlaceholderOnly =
    existing.length === 0 ||
    existing.every((src) => src === "/placeholder.jpg" || src.startsWith("/placeholder.svg"))

  if (hasPlaceholderOnly) {
    return Array.from({ length: 4 }).map((_, idx) => validPool[idx % validPool.length])
  }

  return existing.map((src, idx) => {
    if (src === "/placeholder.jpg" || src.startsWith("/placeholder.svg")) {
      return validPool[idx % validPool.length]
    }
    return src
  })
}

// Generate more products to reach 50+ (simulating a 1000+ product catalog)
const generateMoreProducts = (): Product[] => {
  const templates = products
  const additionalProducts: Product[] = []

  const targetCount = 120
  if (templates.length === 0) return []

  const hashString = (s: string) => {
    let h = 2166136261
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
    return h >>> 0
  }

  const mulberry32 = (seed: number) => {
    return () => {
      let t = (seed += 0x6d2b79f5)
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  for (let i = 0; i < targetCount; i++) {
    const template = templates[i % templates.length]
    const variant = Math.floor(i / templates.length) + 1
    const seed = hashString(`${template.id}:${variant}`)
    const rand = mulberry32(seed)

    const priceDelta = (rand() * 20 - 10) * 0.5
    const nextPrice = Math.max(1, Number((template.price + priceDelta).toFixed(2)))
    const nextRating = Math.min(5, Math.max(3.8, Number((4 + rand()).toFixed(1))))
    const nextReviewCount = Math.floor(rand() * 800) + 50

    additionalProducts.push({
      ...template,
      id: `${template.id}-V${variant}`,
      name: `${template.name} - Variant ${variant}`,
      price: nextPrice,
      rating: nextRating,
      reviewCount: nextReviewCount,
      tags: Array.from(new Set([...(template.tags || []), rand() > 0.7 ? "new arrival" : ""])).filter(Boolean),
    })
  }

  return additionalProducts
}

export const allProducts = [...products, ...generateMoreProducts()].map((p) => ({
  ...p,
  images: normalizeImages(p),
}))

// Helper functions
export function getProductById(id: string): Product | undefined {
  return allProducts.find((p) => p.id === id)
}

export function getProductsByCategory(category: string): Product[] {
  if (["Men", "Women", "Kids", "Shoes"].includes(category)) {
    return allProducts.filter((p) => p.subcategory === category)
  }
  return allProducts.filter((p) => p.category === category)
}

export function getProductsBySubcategory(subcategory: string): Product[] {
  return allProducts.filter((p) => p.subcategory === subcategory)
}

export function getFeaturedProducts(): Product[] {
  return allProducts.filter((p) => p.tags?.includes("bestseller")).slice(0, 8)
}

export function getTrendingProducts(): Product[] {
  return allProducts.filter((p) => p.tags?.includes("trending")).slice(0, 8)
}

export function searchProducts(query: string): Product[] {
  const normalized = query.toLowerCase().trim()
  if (!normalized) return []

  const tokens = normalized.split(/\s+/).filter(Boolean)
  return allProducts.filter((p) => {
    const haystack = [
      p.name,
      p.description,
      p.category,
      p.subcategory || "",
      ...(p.tags || []),
    ]
      .join(" ")
      .toLowerCase()

    return tokens.every((t) => haystack.includes(t))
  })
}

export function getSearchSuggestions(query: string): {
  categories: Category[]
  products: Product[]
} {
  const normalized = query.toLowerCase().trim()
  if (!normalized) {
    return { categories: [], products: [] }
  }

  const categoryMatches = categories
    .filter((c) => c.name.toLowerCase().includes(normalized) || c.slug.toLowerCase().includes(normalized))
    .slice(0, 6)

  const productMatches = searchProducts(normalized)
    .sort((a, b) => {
      const aScore = (a.tags?.includes("bestseller") ? 2 : 0) + (a.tags?.includes("trending") ? 1 : 0)
      const bScore = (b.tags?.includes("bestseller") ? 2 : 0) + (b.tags?.includes("trending") ? 1 : 0)
      return bScore - aScore
    })
    .slice(0, 8)

  return {
    categories: categoryMatches,
    products: productMatches,
  }
}
