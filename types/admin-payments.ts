import type { PaymentStatus } from "@/types/payments"

export type PaymentAttemptStatus =
  | "pending"
  | "verified"
  | "failed"
  | "cancelled"
  | "invalid"

export interface AdminBuyerSummary {
  id: string
  name: string
  email: string
}

export interface AdminPaymentAttempt {
  attemptNumber: number
  gatewayTransactionId: string
  amount: number
  currency: "BDT"
  status: PaymentAttemptStatus
  gatewayValidationId: string | null
  gatewayStatus: string | null
  initiatedAt: string
  completedAt: string | null
}

export interface AdminPaymentGatewayMeta {
  gatewayStatus: string | null
  bankTransactionId: string | null
}

export interface AdminPaymentListItem {
  id: string
  transactionId: string | null
  orderNumber: string | null
  buyer: AdminBuyerSummary
  gateway: "sslcommerz"
  amount: number
  currency: "BDT"
  status: PaymentStatus
  validatedAt: string | null
  createdAt: string
}

export interface AdminPaymentDetail extends AdminPaymentListItem {
  gatewayValidationId: string | null
  gatewayMeta: AdminPaymentGatewayMeta | null
  updatedAt: string
  attempts: AdminPaymentAttempt[]
}

export interface AdminPaymentListResponse {
  payments: AdminPaymentListItem[]
  total: number
  page: number
  pageSize: number
}

export interface AdminPaymentDetailResponse {
  payment: AdminPaymentDetail
}
