import type { ProductFileType } from "@/types/products"

export type ExploreSearchParams = {
  [key: string]: string | string[] | undefined
}

export interface ExploreFilterValues {
  search: string
  category: string
  minPrice: string
  maxPrice: string
  rating: string
  fileType: string
  sort: string
}

export const EXPLORE_SORT_OPTIONS = [
  { value: "newest", label: "Recently added" },
  { value: "best_selling", label: "Best selling" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
] as const

export const EXPLORE_RATING_OPTIONS = [
  { value: "4.5", label: "4.5 & up" },
  { value: "4", label: "4.0 & up" },
  { value: "3.5", label: "3.5 & up" },
  { value: "3", label: "3.0 & up" },
] as const

export const EXPLORE_FILE_TYPES: ProductFileType[] = [
  "ZIP",
  "PDF",
  "PSD",
  "FIG",
  "MP4",
  "MP3",
  "EPUB",
]

export function createEmptyExploreFilters(): ExploreFilterValues {
  return {
    search: "",
    category: "",
    minPrice: "",
    maxPrice: "",
    rating: "",
    fileType: "",
    sort: "",
  }
}

function firstValue(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value
  return raw?.trim() ?? ""
}

export function parseExploreFilters(
  params: ExploreSearchParams
): ExploreFilterValues {
  return {
    search: firstValue(params.search),
    category: firstValue(params.category).toLowerCase(),
    minPrice: firstValue(params.minPrice),
    maxPrice: firstValue(params.maxPrice),
    rating: firstValue(params.rating),
    fileType: firstValue(params.fileType).toUpperCase(),
    sort: firstValue(params.sort).toLowerCase(),
  }
}

export function parseExplorePage(
  params: ExploreSearchParams
): number {
  const raw = firstValue(params.page)
  if (!/^\d+$/.test(raw)) {
    return 1
  }

  const page = Number(raw)
  return Number.isSafeInteger(page) && page > 0 ? page : 1
}

export function buildExploreQueryString(
  filters: ExploreFilterValues,
  page = 1
): string {
  const params = new URLSearchParams()

  const entries: [string, string][] = [
    ["search", filters.search.trim()],
    ["category", filters.category.trim()],
    ["minPrice", filters.minPrice.trim()],
    ["maxPrice", filters.maxPrice.trim()],
    ["rating", filters.rating.trim()],
    ["fileType", filters.fileType.trim().toUpperCase()],
    ["sort", filters.sort.trim()],
  ]

  for (const [key, value] of entries) {
    if (value) {
      params.set(key, value)
    }
  }

  if (page > 1) {
    params.set("page", String(page))
  }

  return params.toString()
}

export function buildExploreHref(
  filters: ExploreFilterValues,
  page = 1
): string {
  const query = buildExploreQueryString(filters, page)
  return query ? `/explore?${query}` : "/explore"
}

export function hasActiveExploreFilters(
  filters: ExploreFilterValues
): boolean {
  return Boolean(
    filters.search ||
      filters.category ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.rating ||
      filters.fileType
  )
}
