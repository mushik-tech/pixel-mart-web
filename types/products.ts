export type ProductFileType =
  "ZIP" | "PDF" | "PSD" | "FIG" | "MP4" | "MP3" | "EPUB"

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
  name: string
  shortDescription: string
  fullDescription: string
  thumbnailUrl: string
  previewImageUrls: string[]
  tags: string[]
  fileType: ProductFileType
  fileSizeBytes: number
  regularPrice: number
  discountPrice: number | null
  effectivePrice: number
  currency: "BDT"
  status: string
  currentVersionNumber: number | null
  rejectionReason: string | null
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
