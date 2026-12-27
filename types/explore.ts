import type {
  ProductFileType,
  ProductRatingSummary,
} from "@/types/products"

export type ExploreSort =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "best_selling"

export interface ExploreProduct {
  id: string
  name: string
  shortDescription: string
  thumbnailUrl: string
  category: {
    id: string
    name: string
    slug: string
  }
  seller: {
    id: string
    storeName: string
    avatarUrl: string | null
  }
  regularPrice: number
  discountPrice: number | null
  effectivePrice: number
  currency: "BDT"
  fileType: ProductFileType
  assetType: string | null
  tags: string[]
  software: string[]
  ratingSummary: ProductRatingSummary
  salesCount: number
  createdAt: string | null
  approvedAt: string | null
}

export interface ExploreProductDetail
  extends Omit<ExploreProduct, "seller"> {
  fullDescription: string
  previewImageUrls: string[]
  fileSizeBytes: number
  updatedAt: string | null
  seller: ExploreProduct["seller"] & {
    storeDescription: string | null
  }
}

export interface ExplorePagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ExploreProductListResponse {
  products: ExploreProduct[]
  pagination: ExplorePagination
}
