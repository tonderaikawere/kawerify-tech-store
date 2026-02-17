import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"

export const metadata = {
  title: "Privacy Policy - Kawerify Tech Store",
  description: "Privacy policy explaining how Kawerify Tech Store collects and uses personal information.",
}

export default function PrivacyPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-muted border-b border-border">
          <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold text-foreground">Privacy Policy</h1>
            <p className="text-muted-foreground mt-2">Last updated: {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <Card>
            <CardContent className="pt-6 space-y-6 text-sm text-muted-foreground">
              <p>
                This Privacy Policy explains how Kawerify Tech Store collects, uses, shares, and protects personal
                information when you use our website and services.
              </p>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">1. Information We Collect</h2>
                <div className="space-y-2">
                  <p>
                    <span className="font-semibold text-foreground">Information you provide:</span> name, email address,
                    phone number, shipping address, and any message content you submit through forms.
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">Order information:</span> items purchased, order
                    totals, and delivery details.
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">Technical information:</span> browser type, device
                    information, approximate location (e.g., city/country), pages viewed, and basic usage analytics.
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">Local preferences:</span> we may store recent searches
                    in your browser (for example, to improve search suggestions).
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">2. How We Use Information</h2>
                <div className="space-y-2">
                  <p>To process orders, deliver products, and provide customer support.</p>
                  <p>To communicate order updates, respond to inquiries, and send service messages.</p>
                  <p>To improve the performance, safety, and usability of the Site.</p>
                  <p>To prevent fraud, abuse, and unauthorized access.</p>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">3. How We Share Information</h2>
                <p>
                  We may share information with service providers that support our operations (such as analytics,
                  communications, payment processing, or delivery services). We do not sell your personal information.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">4. Data Retention</h2>
                <p>
                  We retain personal data only as long as needed for legitimate business purposes (such as fulfilling
                  orders and supporting customers) or to comply with legal obligations.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">5. Security</h2>
                <p>
                  We implement reasonable administrative, technical, and physical safeguards designed to protect your
                  personal information. No method of transmission over the Internet is 100% secure, but we continuously
                  improve our protections.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">6. Your Rights & Choices</h2>
                <div className="space-y-2">
                  <p>You may request access, correction, or deletion of personal information where applicable.</p>
                  <p>You may contact us to ask questions about how your data is used.</p>
                  <p>You can control cookies via your browser settings (see Cookies Policy).</p>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">7. International Visitors</h2>
                <p>
                  If you access the Site from outside our primary operating region, your information may be processed in
                  different jurisdictions, subject to applicable laws.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-foreground mb-2">8. Updates to This Policy</h2>
                <p>
                  We may update this Privacy Policy to reflect changes to our practices or legal requirements. Updates
                  take effect when posted.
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
