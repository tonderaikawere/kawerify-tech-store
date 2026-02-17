export type PaymentMethod =
  | "bank"
  | "ecocash"
  | "mukuru"
  | "innbucks"
  | "cash"
  | "cash_on_delivery"
  | "whatsapp"
  | "email"

export type DeliveryArea = "bulawayo_cbd" | "bulawayo_township" | "outside_bulawayo"

export interface OrderCustomer {
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  zip: string
  country: string
}

export interface OrderLine {
  productId: string
  name: string
  price: number
  quantity: number
  selectedColor?: string
  selectedSize?: string
}

export interface OrderSummary {
  subtotal: number
  shipping: number
  tax: number
  total: number
}

export interface Order {
  id: string
  createdAt: string
  status: "pending" | "paid" | "processing" | "shipped" | "delivered" | "cancelled"
  paymentMethod: PaymentMethod
  deliveryArea: DeliveryArea
  customer: OrderCustomer
  items: OrderLine[]
  summary: OrderSummary
}
