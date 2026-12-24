export type ProductFileType =
  "ZIP" | "PDF" | "PSD" | "FIG" | "MP4" | "MP3" | "EPUB"

export type ProductStatus =
  "pending" | "approved" | "rejected" | "suspended" | "removed" | "archived"

export interface ProductRatingSummary {
  average: number
  count: number
}

export interface Category {
  id: string
  name: string
  slug: string
  parentId: string | null
  description: string | null
}

export interface Product {
  id: string
  sellerId: string
  categoryId: string
  categoryName: string | null
  name: string
  shortDescription: string
  fullDescription: string
  thumbnailUrl: string
  previewImageUrls: string[]
  tags: string[]
  fileType: ProductFileType
  fileSizeBytes: number
  fileName: string | null
  regularPrice: number
  discountPrice: number | null
  effectivePrice: number
  currency: "BDT"
  status: ProductStatus
  currentVersionNumber: number | null
  rejectionReason: string | null
  salesCount: number
  ratingSummary: ProductRatingSummary
  archivedAt: string | null
  submittedAt: string | null
  approvedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface CategoryListResponse {
  categories: Category[]
}

export interface ProductResponse {
  product: Product
}

export interface SellerProductListResponse {
  products: Product[]
  total: number
}
