export type ViewerRole = "buyer" | "seller" | "admin"

export interface HomeViewer {
  name: string
  role: ViewerRole
}

export type CategoryTone =
  | "violet"
  | "lime"
  | "coral"
  | "sky"
  | "rose"
  | "amber"
  | "mint"
  | "indigo"

export type CategoryIconKey =
  | "layout"
  | "shapes"
  | "box"
  | "type"
  | "devices"
  | "notes"
  | "code"
  | "media"

/**
 * Presentation fields (`icon`, `tone`) are UI-only. The remaining fields mirror
 * the planned `categories` document / API shape.
 */
export interface HomeCategory {
  _id: string
  name: string
  slug: string
  description: string
  productCount: number
  icon: CategoryIconKey
  tone: CategoryTone
}

export interface HomeSeller {
  _id: string
  slug: string
  storeName: string
  avatarUrl: string
}

export interface HomeProductCategory {
  _id: string
  name: string
  slug: string
}

export interface RatingSummary {
  average: number
  count: number
}

/**
 * Homepage view of an approved product. Money fields are integer poisha and
 * field names mirror the planned `products` document / API shape.
 */
export interface HomeProduct {
  _id: string
  slug: string
  name: string
  shortDescription: string
  category: HomeProductCategory
  seller: HomeSeller
  thumbnailUrl: string
  regularPrice: number
  discountPrice: number | null
  effectivePrice: number
  currency: "BDT"
  fileType: string
  fileSizeBytes: number
  tags: string[]
  software: string[]
  assetType: string
  ratingSummary: RatingSummary
  salesCount: number
  status: "approved"
  createdAt: string
}

/**
 * Public creator/seller card. Mirrors the public seller profile returned by
 * the planned API.
 */
export interface HomeCreator {
  _id: string
  slug: string
  storeName: string
  ownerName: string
  avatarUrl: string
  bio: string
  productCount: number
  salesCount: number
  ratingAverage: number
  specialties: string[]
  location: string
}

export interface HomeReview {
  _id: string
  reviewerName: string
  reviewerAvatarUrl: string
  rating: number
  comment: string
  createdAt: string
  verifiedPurchase: true
  product: {
    _id: string
    name: string
    slug: string
    thumbnailUrl: string
  }
}

export interface ReviewDistributionRow {
  stars: number
  percent: number
}

export interface HomepageData {
  categories: HomeCategory[]
  featuredProducts: HomeProduct[]
  trendingProducts: HomeProduct[]
  featuredCreators: HomeCreator[]
  reviews: HomeReview[]
  reviewSummary: {
    average: number
    total: number
    distribution: ReviewDistributionRow[]
  }
  searchSuggestions: string[]
}
