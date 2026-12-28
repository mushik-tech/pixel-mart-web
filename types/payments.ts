export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled"
export type OrderStatus = PaymentStatus

export interface InitiatePaymentData {
  paymentUrl: string
  orderNumber: string
  transactionId: string
  amount: number
  currency: "BDT"
}

export interface InitiatePaymentEnvelope {
  success: true
  data: InitiatePaymentData
}

export interface PaymentReceiptItem {
  productId: string
  productName: string
  sellerStoreName: string
  quantity: number
  unitRegularPrice: number
  unitPaidPrice: number
  lineTotal: number
}

export interface PaymentReceipt {
  order: {
    orderNumber: string
    status: OrderStatus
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
  payment: {
    status: PaymentStatus
    gateway: "sslcommerz"
    amount: number
    currency: "BDT"
    transactionId: string | null
    gatewayValidationId: string | null
    validatedAt: string | null
    gatewayMeta: {
      gatewayStatus: string | null
      bankTransactionId: string | null
    } | null
  } | null
}

export interface PaymentReceiptEnvelope {
  success: true
  data: PaymentReceipt
}
