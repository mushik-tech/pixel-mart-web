import type { Product } from "@/types/products"

export interface AdminProduct extends Product {
  sellerName: string
  sellerEmail: string | null
}

export interface AdminProductListResponse {
  products: AdminProduct[]
  total: number
}

export interface AdminProductResponse {
  product: AdminProduct
}

export interface AdminProductDeleteResponse {
  id: string
  deleted: boolean
}
