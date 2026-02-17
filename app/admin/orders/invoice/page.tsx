import { Suspense } from "react"
import { AdminOrderInvoiceClient } from "@/app/admin/orders/invoice/order-invoice-client"

export default function AdminOrderInvoicePage() {
  return (
    <Suspense fallback={<div className="text-muted-foreground">Loading...</div>}>
      <AdminOrderInvoiceClient />
    </Suspense>
  )
}
