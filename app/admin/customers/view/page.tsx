import { Suspense } from "react"
import { AdminCustomerViewClient } from "@/app/admin/customers/view/customer-view-client"

export default function AdminCustomerViewPage() {
  return (
    <Suspense fallback={<div className="text-muted-foreground">Loading...</div>}>
      <AdminCustomerViewClient />
    </Suspense>
  )
}
