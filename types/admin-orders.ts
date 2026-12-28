import type { AdminBuyerSummary, AdminPaymentDetail } from "@/types/admin-payments"
import type { OrderStatus } from "@/types/payments"

export interface AdminOrderItemSummary {
  productId: string
  productName: string
  sellerStoreName: string
  quantity: number
  lineTotal: number
}

export interface AdminOrderListItem {
  id: string
  orderNumber: string
  status: OrderStatus
  currency: "BDT"
  totalAmount: number
  itemCount: number
  items: AdminOrderItemSummary[]
  buyer: AdminBuyerSummary
  createdAt: string
  paidAt: string | null
  failedAt: string | null
  cancelledAt: string | null
  updatedAt: string
}

export interface AdminOrderDetailItem extends AdminOrderItemSummary {
  sellerId: string
  unitRegularPrice: number
  unitPaidPrice: number
  commissionRateBps: number
  commissionAmount: number
  sellerNetAmount: number
}

export interface AdminOrderDetail {
  id: string
  orderNumber: string
  status: OrderStatus
  currency: "BDT"
  subtotal: number
  discountTotal: number
  totalAmount: number
  itemCount: number
  items: AdminOrderDetailItem[]
  buyer: AdminBuyerSummary
  paidAt: string | null
  failedAt: string | null
  cancelledAt: string | null
  createdAt: string
  updatedAt: string
  payment: AdminPaymentDetail | null
}

export interface AdminOrderListResponse {
  orders: AdminOrderListItem[]
  total: number
  page: number
  pageSize: number
}

export interface AdminOrderDetailResponse {
  order: AdminOrderDetail
}
