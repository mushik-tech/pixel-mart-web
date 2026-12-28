import type {
  OrderStatus,
  PaymentReceiptItem,
  PaymentStatus,
} from "@/types/payments"

export interface BuyerOrder {
  orderNumber: string
  status: OrderStatus
  paymentStatus: PaymentStatus | null
  currency: "BDT"
  subtotal: number
  discountTotal: number
  totalAmount: number
  itemCount: number
  items: PaymentReceiptItem[]
  paidAt: string | null
  failedAt: string | null
  cancelledAt: string | null
  createdAt: string
  updatedAt: string
}

export interface BuyerOrdersData {
  orders: BuyerOrder[]
}

export interface BuyerOrdersEnvelope {
  success: true
  data: BuyerOrdersData
}
