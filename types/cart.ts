import type { ProductFileType } from "@/types/products"

export interface CartAvailableItem {
  productId: string
  available: true
  name: string
  thumbnailUrl: string
  fileType: ProductFileType
  seller: {
    id: string
    storeName: string
  }
  regularPrice: number
  discountPrice: number | null
  effectivePrice: number
  currency: "BDT"
  quantity: number
  addedAt: string
}

export interface CartUnavailableItem {
  productId: string
  available: false
  quantity: number
  addedAt: string
}

export type CartItem = CartAvailableItem | CartUnavailableItem

export interface CartData {
  items: CartItem[]
  itemCount: number
  availableItemCount: number
}

export interface CartEnvelope {
  success: true
  data: {
    cart: CartData
  }
}
