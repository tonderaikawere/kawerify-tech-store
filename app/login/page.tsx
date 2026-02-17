import { Suspense } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { LoginClient } from "@/app/login/login-client"

export default function LoginPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <Suspense>
          <LoginClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
