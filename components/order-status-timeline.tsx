"use client"

import type { Order } from "@/lib/order"

const steps: Array<{ key: Order["status"]; label: string }> = [
  { key: "pending", label: "Pending" },
  { key: "paid", label: "Paid" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
]

function getStepIndex(status: Order["status"]) {
  const idx = steps.findIndex((s) => s.key === status)
  return idx === -1 ? 0 : idx
}

export function OrderStatusTimeline({ status }: { status: Order["status"] }) {
  if (status === "cancelled") {
    return (
      <div className="rounded-md border border-border/60 p-3">
        <div className="text-xs text-muted-foreground">Tracking</div>
        <div className="mt-2 text-sm font-semibold text-destructive">Cancelled</div>
      </div>
    )
  }

  const activeIdx = getStepIndex(status)

  return (
    <div className="rounded-md border border-border/60 p-3">
      <div className="text-xs text-muted-foreground">Tracking</div>

      <div className="mt-3 grid grid-cols-5 gap-2">
        {steps.map((s, idx) => {
          const done = idx <= activeIdx
          return (
            <div key={s.key} className="min-w-0">
              <div className={`h-2 w-full rounded-full ${done ? "bg-primary" : "bg-muted"}`} />
              <div className={`mt-2 text-[11px] truncate ${done ? "text-foreground" : "text-muted-foreground"}`}>{s.label}</div>
            </div>
          )
        })}
      </div>

      <div className="mt-3 text-xs text-muted-foreground">Current: <span className="text-foreground font-semibold">{status}</span></div>
    </div>
  )
}
