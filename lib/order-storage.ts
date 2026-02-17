"use client"

import type { Order } from "@/lib/order"

const ORDERS_KEY = "kt_orders"
const LAST_ORDER_KEY = "kt_last_order_id"

function safeParseJson(raw: string | null): unknown {
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function saveOrder(order: Order) {
  const raw = window.localStorage.getItem(ORDERS_KEY)
  const parsed = safeParseJson(raw)
  const list = Array.isArray(parsed) ? parsed : []
  const next = [order, ...list.filter((o) => (o as any)?.id !== order.id)].slice(0, 200)
  window.localStorage.setItem(ORDERS_KEY, JSON.stringify(next))
  window.localStorage.setItem(LAST_ORDER_KEY, order.id)
}

export function getOrderById(orderId: string): Order | null {
  const raw = window.localStorage.getItem(ORDERS_KEY)
  const parsed = safeParseJson(raw)
  if (!Array.isArray(parsed)) return null
  const found = parsed.find((o) => (o as any)?.id === orderId)
  return (found as Order) || null
}

export function getLastOrderId(): string | null {
  const raw = window.localStorage.getItem(LAST_ORDER_KEY)
  return raw || null
}
