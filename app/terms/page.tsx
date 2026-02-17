import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"

export const metadata = {
  title: "Terms & Conditions - Kawerify Tech Store",
  description: "Terms and conditions for using Kawerify Tech Store and purchasing products.",
}

export default function TermsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold text-foreground">Terms & Conditions</h1>
            <p className="text-muted-foreground mt-2">Last updated: {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <Card>
            <CardContent className="pt-6 space-y-6 text-sm text-muted-foreground">
              <p>
                These Terms & Conditions ("Terms") govern your use of the Kawerify Tech Store website (the "Site") and
                any purchases made through the Site. By accessing the Site or placing an order, you agree to these Terms.
              </p>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">1. About Us</h2>
                <p>
                  Kawerify Tech Store is operated by Kawerify Tech. We provide an online shopping experience for products
                  across multiple categories. References to "we", "us", or "our" mean Kawerify Tech Store.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">2. Eligibility & Account Responsibilities</h2>
                <p>
                  You must provide accurate information when placing an order or contacting support. You are responsible
                  for maintaining the confidentiality of any account/device you use to access the Site.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">3. Products, Pricing & Availability</h2>
                <p>
                  Product listings may include descriptions, images, and specifications for convenience. We work to keep
                  information accurate, but content may contain errors. Prices and availability can change at any time.
                  We may correct errors and update information without prior notice.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">4. Orders & Order Confirmation</h2>
                <p>
                  An order is considered placed once you complete checkout. Order confirmation does not guarantee
                  acceptance. We may refuse or cancel orders due to suspected fraud, pricing errors, stock limitations,
                  verification issues, or other reasonable reasons.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">5. Payments</h2>
                <p>
                  Payments are processed using methods presented at checkout. You agree to provide valid billing details.
                  If payment authorization fails, your order may not be completed. For more detail, see our Payments
                  Policy.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">6. Shipping, Delivery & Risk of Loss</h2>
                <p>
                  Delivery times are estimates and may be impacted by carriers, customs, holidays, or events outside our
                  control. Risk of loss generally transfers upon delivery to the address provided at checkout.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">7. Returns, Refunds & Exchanges</h2>
                <p>
                  Returns are subject to eligibility requirements and timelines described on our Returns & Refunds page.
                  Items may need to be unused and in original packaging. Refund timing depends on inspection and the
                  payment provider.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">8. Promotions & Discount Codes</h2>
                <p>
                  Promotions may have conditions such as expiration dates, minimum order values, category exclusions, and
                  limited quantities. We may modify or end promotions at any time.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">9. Prohibited Use</h2>
                <p>
                  You agree not to misuse the Site, attempt unauthorized access, interfere with site operations, or use
                  automated systems to scrape content, overload infrastructure, or harvest data.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">10. Intellectual Property</h2>
                <p>
                  The Site and its content (logos, text, graphics, and design) are owned by Kawerify Tech or its licensors
                  and are protected by applicable laws. You may not reproduce or distribute content without permission.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">11. Disclaimer of Warranties</h2>
                <p>
                  The Site is provided on an "as is" and "as available" basis. We do not guarantee uninterrupted or
                  error-free access. Some products may have manufacturer warranties; where applicable, details are
                  described in our Warranty Policy.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">12. Limitation of Liability</h2>
                <p>
                  To the maximum extent permitted by law, Kawerify Tech is not liable for indirect, incidental, special,
                  consequential, or punitive damages arising from your use of the Site or purchase of products.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">13. Changes to These Terms</h2>
                <p>
                  We may update these Terms from time to time to reflect changes in our business, products, or legal
                  requirements. Updates take effect when posted.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">14. Contact</h2>
                <p>
                  For questions about these Terms, please contact us via the Contact page.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  )
}
