import { Suspense } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { RegisterClient } from "@/app/register/register-client"

export default function RegisterPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <Suspense>
          <RegisterClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
