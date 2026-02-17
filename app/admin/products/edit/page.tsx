import { Suspense } from "react"
import { AdminProductEditClient } from "@/app/admin/products/edit/product-edit-client"

export default function AdminProductEditPage() {
  return (
    <Suspense fallback={<div className="text-muted-foreground">Loading...</div>}>
      <AdminProductEditClient />
    </Suspense>
  )
}
