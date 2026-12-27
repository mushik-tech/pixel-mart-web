import type { ExploreProduct } from "@/types/explore"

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
 * the `categories` collection.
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

/** Public featured-seller card returned by `GET /api/home`. */
export interface FeaturedCreator {
  id: string
  storeName: string
  ownerName: string
  avatarUrl: string | null
  storeDescription: string | null
  productCount: number
}

/** Dynamic homepage sections returned by `GET /api/home`. */
export interface HomepageSectionsData {
  featuredProducts: ExploreProduct[]
  trendingProducts: ExploreProduct[]
  featuredCreators: FeaturedCreator[]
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
  reviews: HomeReview[]
  reviewSummary: {
    average: number
    total: number
    distribution: ReviewDistributionRow[]
  }
  searchSuggestions: string[]
}
