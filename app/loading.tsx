import { Header } from "@/components/header"
import { Footer } from "@/components/footer"

export default function Loading() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto">
            <div className="h-6 w-48 rounded bg-muted animate-pulse" />
            <div className="mt-4 h-4 w-full rounded bg-muted animate-pulse" />
            <div className="mt-2 h-4 w-5/6 rounded bg-muted animate-pulse" />
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="h-32 rounded-lg border border-border bg-card animate-pulse" />
              <div className="h-32 rounded-lg border border-border bg-card animate-pulse" />
              <div className="h-32 rounded-lg border border-border bg-card animate-pulse" />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
