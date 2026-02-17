import Link from "next/link"
import {
  ArrowRight,
  Package,
  ShieldCheck,
  Truck,
  HeadphonesIcon,
  Shirt,
  User,
  UserRound,
  Baby,
  Footprints,
  Gem,
  Smartphone,
  ToyBrick,
  Monitor,
  Home,
  BookOpen,
} from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { categories } from "@/lib/products-data"
import { HomeClient } from "@/app/home-client"

const categoryIconMap = {
  shirt: Shirt,
  user: User,
  "user-round": UserRound,
  baby: Baby,
  footprints: Footprints,
  gem: Gem,
  smartphone: Smartphone,
  "toy-brick": ToyBrick,
  monitor: Monitor,
  home: Home,
  "book-open": BookOpen,
} as const

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary/10 via-accent/5 to-background border-b border-border">
          <div className="container mx-auto px-4 py-16 md:py-24">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-6xl font-bold mb-6 text-balance text-foreground">
                Discover Amazing Products at Unbeatable Prices
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 text-balance">
                Shop from over 1,000+ quality products across clothing, jewelry, gadgets, toys, and more. Fast shipping
                and secure payments guaranteed.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Button size="lg" asChild>
                  <Link href="/category/clothing">
                    Shop Now <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/contact">Contact Us</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Categories Grid */}
        <section className="container mx-auto px-4 py-12 md:py-16">
          <h2 className="text-3xl font-bold mb-8 text-center text-foreground">Shop by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              <Link key={category.id} href={`/category/${category.slug}`}>
                <Card className="group hover:shadow-lg hover:border-primary/50 transition-all">
                  <CardContent className="flex flex-col items-center justify-center p-6 text-center min-h-[140px]">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:bg-primary/15 transition-colors">
                      {(() => {
                        const Icon = categoryIconMap[category.icon as keyof typeof categoryIconMap] || Package
                        return <Icon className="h-6 w-6" />
                      })()}
                    </div>
                    <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">
                      {category.name}
                    </h3>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        <HomeClient />

        {/* Features */}
        <section className="bg-primary/5 py-12 md:py-16">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="flex flex-col items-center text-center">
                <div className="bg-primary/10 p-4 rounded-full mb-4">
                  <Truck className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2 text-foreground">Fast Shipping</h3>
                <p className="text-sm text-muted-foreground">Quick delivery on all orders</p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="bg-primary/10 p-4 rounded-full mb-4">
                  <ShieldCheck className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2 text-foreground">Secure Payment</h3>
                <p className="text-sm text-muted-foreground">100% secure transactions</p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="bg-primary/10 p-4 rounded-full mb-4">
                  <Package className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2 text-foreground">Easy Returns</h3>
                <p className="text-sm text-muted-foreground">30-day return policy</p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="bg-primary/10 p-4 rounded-full mb-4">
                  <HeadphonesIcon className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2 text-foreground">24/7 Support</h3>
                <p className="text-sm text-muted-foreground">Always here to help</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
