export interface SellerSaleLine {
  orderNumber: string
  productId: string
  productName: string
  purchaseDate: string | null
  quantity: number
  grossSale: number
  commission: number
  netEarnings: number
}

export interface SellerSalesEnvelope {
  success: true
  data: {
    sales: SellerSaleLine[]
  }
}

export interface SellerEarningsSummary {
  grossSales: number
  platformCommission: number
  netEarnings: number
  paidOrderCount: number
  paidItemCount: number
}

export interface SellerEarningsEnvelope {
  success: true
  data: {
    summary: SellerEarningsSummary
    history: SellerSaleLine[]
  }
}
