import { Suspense } from "react"
import { AdminOrderViewClient } from "@/app/admin/orders/view/order-view-client"

export default function AdminOrderViewPage() {
  return (
    <Suspense fallback={<div className="text-muted-foreground">Loading...</div>}>
      <AdminOrderViewClient />
    </Suspense>
  )
}
