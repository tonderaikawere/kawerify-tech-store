import { Suspense } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { OrderConfirmationClient } from "@/app/order-confirmation/order-confirmation-client"

export default function OrderConfirmationPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <Suspense>
          <OrderConfirmationClient />
        </Suspense>
      </main>

      <Footer />
    </div>
  )
}
