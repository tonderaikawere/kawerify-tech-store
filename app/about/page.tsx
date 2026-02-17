import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"
import { Target, Users, Award, TrendingUp, BookOpen, Globe } from "lucide-react"

export const metadata = {
  title: "About Us - Kawerify Tech Store",
  description: "Learn more about Kawerify Tech and our mission to provide quality products and services.",
}

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-gradient-to-br from-primary/10 via-accent/5 to-background border-b border-border">
          <div className="container mx-auto px-4 py-16">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6 text-balance text-foreground">About Kawerify Tech</h1>
              <p className="text-lg text-muted-foreground text-balance">
                Your trusted partner for quality products, innovative solutions, and exceptional service.
              </p>
            </div>
          </div>
        </div>

        <section className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-6 text-foreground">Who We Are</h2>
            <div className="space-y-4 text-muted-foreground">
              <p className="leading-relaxed">
                Kawerify Tech is a leading technology company based in Bulawayo, Zimbabwe, specializing in custom web and
                mobile app development, digital marketing, and IT training. With over 500 successful projects completed,
                we've established ourselves as trusted innovators in the tech space.
              </p>
              <p className="leading-relaxed">
                Our e-commerce platform extends our commitment to excellence by offering a curated selection of quality
                products across multiple categories including clothing, jewelry, gadgets, toys, electronics, home goods,
                and our exclusive collection of educational books written by our expert team.
              </p>
              <p className="leading-relaxed">
                We believe in making technology and quality products accessible to everyone. Whether you're shopping for
                the latest gadgets, upgrading your wardrobe, or investing in educational materials, Kawerify Tech Store
                is your one-stop destination for all your needs.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-muted/50 py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8 text-center text-foreground">Our Values</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                  <CardContent className="pt-6">
                    <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                      <Target className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-bold text-lg mb-2 text-foreground">Quality First</h3>
                    <p className="text-sm text-muted-foreground">
                      We carefully curate every product to ensure you receive only the best quality items.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                      <Users className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-bold text-lg mb-2 text-foreground">Customer Focus</h3>
                    <p className="text-sm text-muted-foreground">
                      Your satisfaction is our priority. We're here to support you every step of the way.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                      <Award className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-bold text-lg mb-2 text-foreground">Excellence</h3>
                    <p className="text-sm text-muted-foreground">
                      We strive for excellence in everything we do, from product selection to customer service.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                      <TrendingUp className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-bold text-lg mb-2 text-foreground">Innovation</h3>
                    <p className="text-sm text-muted-foreground">
                      We constantly evolve to bring you the latest products and shopping experiences.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                      <BookOpen className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-bold text-lg mb-2 text-foreground">Education</h3>
                    <p className="text-sm text-muted-foreground">
                      We empower through knowledge with educational publications and practical learning resources.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                      <Globe className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-bold text-lg mb-2 text-foreground">Global Reach</h3>
                    <p className="text-sm text-muted-foreground">
                      Based in Zimbabwe, serving customers worldwide with reliable international shipping.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-6 text-foreground">Our Story</h2>
            <div className="space-y-4 text-muted-foreground">
              <p className="leading-relaxed">
                Founded with a vision to bridge the technology gap in Africa, Kawerify Tech has grown from a small
                software development firm into a comprehensive technology solutions provider. Our success in delivering
                over 500 projects for clients worldwide inspired us to expand into e-commerce.
              </p>
              <p className="leading-relaxed">
                Today, Kawerify Tech Store represents our commitment to providing accessible, quality products to our
                community and beyond. From the latest tech gadgets to educational materials, we've built a platform that
                serves diverse needs while maintaining the high standards that define our brand.
              </p>
              <p className="leading-relaxed">
                Our unique book collection, featuring works by T. Sibanda, I. Phiri, and the Kawerify Tech development
                team, shares valuable insights from our years of experience in technology, business, and education.
                These publications complement our product offerings and reflect our dedication to knowledge sharing.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-primary/5 py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-3xl font-bold mb-6 text-foreground">Why Shop With Us?</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                <div>
                  <h3 className="font-bold text-lg mb-2 text-foreground">Extensive Selection</h3>
                  <p className="text-muted-foreground">
                    Over 1,000 products across multiple categories, all carefully selected for quality and value.
                  </p>
                </div>
                <div>
                  <h3 className="font-bold text-lg mb-2 text-foreground">Competitive Pricing</h3>
                  <p className="text-muted-foreground">
                    Great prices with regular discounts and special offers to help you save more.
                  </p>
                </div>
                <div>
                  <h3 className="font-bold text-lg mb-2 text-foreground">Fast Shipping</h3>
                  <p className="text-muted-foreground">
                    Quick processing and reliable delivery to get your orders to you as soon as possible.
                  </p>
                </div>
                <div>
                  <h3 className="font-bold text-lg mb-2 text-foreground">Secure Payments</h3>
                  <p className="text-muted-foreground">
                    Multiple payment options with industry-standard security to protect your transactions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
