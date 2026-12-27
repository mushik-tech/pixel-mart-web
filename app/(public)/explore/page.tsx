import type { Metadata } from "next"
import Link from "next/link"
import { AlertCircle, PackageSearch } from "lucide-react"

import { ExploreFilters } from "@/components/explore/explore-filters"
import { ExplorePagination } from "@/components/explore/explore-pagination"
import { ExploreProductCard } from "@/components/explore/explore-product-card"
import { buttonVariants } from "@/components/ui/button"
import { fetchServerApi } from "@/lib/api/server"
import {
  buildExploreHref,
  buildExploreQueryString,
  parseExploreFilters,
  parseExplorePage,
  type ExploreSearchParams,
} from "@/lib/explore"
import { cn } from "@/lib/utils"
import type { ExploreProductListResponse } from "@/types/explore"
import type { CategoryListResponse, Category } from "@/types/products"

export const metadata: Metadata = {
  title: "Explore Products",
  description:
    "Search, filter, and sort approved digital products on PixelMart.",
}

export const dynamic = "force-dynamic"

interface ExplorePageProps {
  searchParams: Promise<ExploreSearchParams>
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const params = await searchParams
  const filters = parseExploreFilters(params)
  const page = parseExplorePage(params)
  const queryString = buildExploreQueryString(filters, page)

  let productsData: ExploreProductListResponse | null = null
  let categories: Category[] = []
  let loadError: string | null = null

  try {
    const [productResponse, categoryResponse] = await Promise.all([
      fetchServerApi<ExploreProductListResponse>(
        `/api/products${queryString ? `?${queryString}` : ""}`
      ),
      fetchServerApi<CategoryListResponse>("/api/categories"),
    ])
    productsData = productResponse
    categories = categoryResponse.categories
  } catch (error) {
    loadError =
      error instanceof Error
        ? error.message
        : "Unable to load products. Please try again."
  }

  const pagination = productsData?.pagination
  const products = productsData?.products ?? []
  const filtersKey = buildExploreQueryString(filters, 1)
  const hasSearchOrFilters = Boolean(
    filters.search ||
      filters.category ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.rating ||
      filters.fileType
  )
  const firstResult =
    pagination && pagination.total > 0
      ? (pagination.page - 1) * pagination.limit + 1
      : 0
  const lastResult = pagination
    ? Math.min(pagination.page * pagination.limit, pagination.total)
    : 0
  const isPageOutOfRange =
    pagination !== undefined && pagination.total > 0 && products.length === 0

  return (
    <section className="px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
            Product discovery
          </div>

          <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.045em] text-foreground sm:text-5xl">
            Explore <span className="text-violet">Products.</span>
          </h1>

          <p className="mt-4 max-w-2xl text-[0.98rem] leading-7 text-muted-foreground">
            Search, filter, and sort approved digital products from independent
            creators. Every search, filter, sort, and page is applied by the
            PixelMart catalog API.
          </p>
        </div>

        {loadError ? (
          <div
            role="alert"
            className="mt-8 rounded-[1.75rem] border border-destructive/25 bg-card p-8 text-center shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)] sm:p-10"
          >
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-semibold tracking-[-0.03em] text-card-foreground">
              We couldn&apos;t load the catalog
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              {loadError}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <Link
                href={buildExploreHref(filters, 1)}
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "h-10 rounded-full px-5 text-sm font-semibold"
                )}
              >
                Try again
              </Link>
              <Link
                href="/explore"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-10 rounded-full px-5 text-sm font-semibold"
                )}
              >
                Clear filters
              </Link>
            </div>
          </div>
        ) : productsData && pagination ? (
          <>
            <div className="mt-7">
              <ExploreFilters
                key={`${filtersKey}#${pagination.page}`}
                categories={categories}
                initialFilters={filters}
                total={pagination.total}
              />
            </div>

            {products.length === 0 ? (
              <div className="mt-8 rounded-[1.75rem] border border-border/80 bg-card p-8 text-center shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)] sm:p-12">
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-secondary text-muted-foreground">
                  <PackageSearch className="size-6" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-display text-2xl font-semibold tracking-[-0.03em] text-card-foreground">
                  {isPageOutOfRange
                    ? "This page has no products"
                    : "No products found"}
                </h2>
                <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                  {isPageOutOfRange
                    ? `There are ${pagination.total} matching products, but page ${pagination.page} is past the last page.`
                    : hasSearchOrFilters
                      ? `No approved products match ${
                          filters.search
                            ? `your search for “${filters.search}”`
                            : "the selected filters"
                        }. Try a different keyword or clear a filter.`
                      : "No approved products are available yet. Check back soon for new listings."}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                  {isPageOutOfRange ? (
                    <Link
                      href={buildExploreHref(filters, 1)}
                      className={cn(
                        buttonVariants({ variant: "default" }),
                        "h-10 rounded-full px-5 text-sm font-semibold"
                      )}
                    >
                      Back to first page
                    </Link>
                  ) : null}
                  {hasSearchOrFilters ? (
                    <Link
                      href="/explore"
                      className={cn(
                        buttonVariants({
                          variant: isPageOutOfRange ? "outline" : "default",
                        }),
                        "h-10 rounded-full px-5 text-sm font-semibold"
                      )}
                    >
                      Clear search &amp; filters
                    </Link>
                  ) : null}
                </div>
              </div>
            ) : (
              <>
                <div className="mt-8 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-muted-foreground">
                    Showing{" "}
                    <span className="font-semibold text-foreground">
                      {firstResult}–{lastResult}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-foreground">
                      {pagination.total}
                    </span>{" "}
                    approved product{pagination.total === 1 ? "" : "s"}
                  </p>
                  <p className="text-xs font-medium text-muted-foreground">
                    Page {pagination.page} of {pagination.totalPages} ·{" "}
                    {pagination.limit} per page
                  </p>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                  {products.map((product) => (
                    <ExploreProductCard key={product.id} product={product} />
                  ))}
                </div>

                <ExplorePagination
                  filters={filters}
                  pagination={pagination}
                />
              </>
            )}
          </>
        ) : null}
      </div>
    </section>
  )
}
