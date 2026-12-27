import type { ProductFileType } from "@/types/products"

export type CheckoutMode = "cart" | "buy_now"

export interface OrderSummaryItem {
  productId: string
  name: string
  thumbnailUrl: string
  fileType: ProductFileType
  quantity: number
  seller: {
    id: string
    storeName: string
  }
  regularPrice: number
  discountPrice: number | null
  effectivePrice: number
  currency: "BDT"
  lineSubtotal: number
  lineDiscount: number
  lineTotal: number
}

export interface UnavailableOrderItem {
  productId: string
  quantity: number
  addedAt: string
}

export interface OrderSummary {
  mode: CheckoutMode
  items: OrderSummaryItem[]
  unavailableItems: UnavailableOrderItem[]
  subtotal: number
  discountTotal: number
  totalAmount: number
  itemCount: number
  currency: "BDT"
}

export interface CheckoutSummaryEnvelope {
  success: true
  data: {
    summary: OrderSummary
  }
}
