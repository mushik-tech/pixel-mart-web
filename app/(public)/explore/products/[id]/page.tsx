import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  CalendarDays,
  FileType2,
  HardDrive,
  Layers,
  Star,
  Tag,
} from "lucide-react"

import { ProductPurchaseActions } from "@/components/explore/product-purchase-actions"
import { buttonVariants } from "@/components/ui/button"
import { fetchServerApi } from "@/lib/api/server"
import { resolveAssetUrl } from "@/lib/assets"
import { getServerCurrentUser } from "@/lib/auth/server"
import {
  formatBDT,
  formatSalesCount,
  getDiscountPercent,
} from "@/lib/format"
import { formatFileSize } from "@/lib/validations/product"
import { cn } from "@/lib/utils"
import type { ExploreProductDetail } from "@/types/explore"

export const metadata: Metadata = {
  title: "Product Details",
  description: "View approved digital product details on PixelMart.",
}

export const dynamic = "force-dynamic"

interface ProductDetailPageProps {
  params: Promise<{ id: string }>
}

function formatDate(value: string | null): string | null {
  if (!value) {
    return null
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return null
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(date)
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { id } = await params

  let product: ExploreProductDetail | null = null
  let loadError: string | null = null

  try {
    const response = await fetchServerApi<{ product: ExploreProductDetail }>(
      `/api/products/${encodeURIComponent(id)}`
    )
    product = response.product
  } catch (error) {
    const status = (error as { status?: number }).status
    if (status === 404 || status === 400) {
      notFound()
    }
    loadError =
      error instanceof Error
        ? error.message
        : "Unable to load this product. Please try again."
  }

  if (!product) {
    return (
      <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-2xl rounded-[1.75rem] border border-border/80 bg-card p-8 text-center shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)]">
          <h1 className="font-display text-3xl font-semibold tracking-[-0.04em] text-card-foreground">
            Product unavailable
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {loadError}
          </p>
          <Link
            href="/explore"
            className={cn(
              buttonVariants({ variant: "default" }),
              "mt-6 h-10 rounded-full px-5 text-sm font-semibold"
            )}
          >
            Back to Explore
          </Link>
        </div>
      </section>
    )
  }

  const viewer = await getServerCurrentUser()
  const thumbnailUrl =
    resolveAssetUrl(product.thumbnailUrl) ?? "/images/products/ui-dashboard.jpg"
  const previewUrls = product.previewImageUrls
    .map((url) => resolveAssetUrl(url))
    .filter((url): url is string => Boolean(url && url !== thumbnailUrl))
  const avatarUrl = resolveAssetUrl(product.seller.avatarUrl)
  const discountPercent = getDiscountPercent(
    product.regularPrice,
    product.discountPrice
  )
  const lastUpdated =
    formatDate(product.updatedAt ?? product.approvedAt ?? product.createdAt) ??
    "—"

  return (
    <section className="px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-16">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Explore
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10">
          <div>
            <div className="overflow-hidden rounded-[1.75rem] border border-border/80 bg-secondary shadow-[0_24px_55px_-38px_rgba(14,14,17,0.65)]">
              <div className="aspect-16/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumbnailUrl}
                  alt={product.name}
                  className="size-full object-cover"
                />
              </div>
            </div>

            {previewUrls.length > 0 ? (
              <div className="mt-3 grid grid-cols-2 gap-3">
                {previewUrls.map((url) => (
                  <div
                    key={url}
                    className="aspect-16/10 overflow-hidden rounded-2xl border border-border/80 bg-secondary"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`${product.name} preview`}
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : null}

            <div className="mt-8 rounded-[1.5rem] border border-border/80 bg-card p-5 shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)] sm:p-6">
              <h2 className="font-display text-xl font-semibold tracking-[-0.03em] text-card-foreground">
                About this product
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground">
                {product.fullDescription || product.shortDescription}
              </p>
            </div>
          </div>

          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {product.category.name}
            </div>

            <h1 className="mt-4 font-display text-3xl font-semibold leading-[1.08] tracking-[-0.04em] text-foreground sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-4 text-[0.95rem] leading-7 text-muted-foreground">
              {product.shortDescription}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
              <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                <Star
                  className="size-4 fill-amber-400 text-amber-400"
                  aria-hidden="true"
                />
                {product.ratingSummary.average.toFixed(1)}
              </span>
              <span className="text-muted-foreground">
                ({product.ratingSummary.count} review
                {product.ratingSummary.count === 1 ? "" : "s"})
              </span>
              <span aria-hidden="true" className="size-1 rounded-full bg-border" />
              <span className="text-muted-foreground">
                {formatSalesCount(product.salesCount)} sales
              </span>
            </div>

            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-border/80 bg-card p-3.5">
              {avatarUrl ? (
                <span className="relative size-11 shrink-0 overflow-hidden rounded-full border border-border bg-secondary">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={avatarUrl}
                    alt=""
                    className="size-full object-cover"
                  />
                </span>
              ) : (
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-border bg-secondary font-display text-base font-bold text-muted-foreground">
                  {product.seller.storeName.charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Sold by
                </p>
                <p className="truncate font-display text-base font-semibold tracking-[-0.02em] text-card-foreground">
                  {product.seller.storeName}
                </p>
                {product.seller.storeDescription ? (
                  <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-muted-foreground">
                    {product.seller.storeDescription}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-5 rounded-[1.5rem] border border-border/80 bg-card p-5 shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)]">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-display text-3xl font-bold tracking-[-0.04em] text-card-foreground">
                  {formatBDT(product.effectivePrice)}
                </span>
                {product.discountPrice !== null ? (
                  <>
                    <span className="text-sm text-muted-foreground line-through">
                      {formatBDT(product.regularPrice)}
                    </span>
                    {discountPercent > 0 ? (
                      <span className="rounded-full bg-coral px-2.5 py-1 text-[0.65rem] font-bold text-ink">
                        -{discountPercent}%
                      </span>
                    ) : null}
                  </>
                ) : null}
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                One-time payment in BDT (৳)
              </p>
            </div>

            <ProductPurchaseActions
              productId={product.id}
              productName={product.name}
              viewerRole={viewer?.role ?? null}
            />

            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl border border-border/80 bg-card p-3.5">
                <dt className="flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <FileType2 className="size-3.5" aria-hidden="true" />
                  File type
                </dt>
                <dd className="mt-1.5 font-semibold text-card-foreground">
                  {product.fileType}
                </dd>
              </div>
              <div className="rounded-2xl border border-border/80 bg-card p-3.5">
                <dt className="flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <HardDrive className="size-3.5" aria-hidden="true" />
                  File size
                </dt>
                <dd className="mt-1.5 font-semibold text-card-foreground">
                  {formatFileSize(product.fileSizeBytes)}
                </dd>
              </div>
              <div className="rounded-2xl border border-border/80 bg-card p-3.5">
                <dt className="flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <Layers className="size-3.5" aria-hidden="true" />
                  Asset type
                </dt>
                <dd className="mt-1.5 font-semibold text-card-foreground">
                  {product.assetType ?? product.category.name}
                </dd>
              </div>
              <div className="rounded-2xl border border-border/80 bg-card p-3.5">
                <dt className="flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  Last updated
                </dt>
                <dd className="mt-1.5 font-semibold text-card-foreground">
                  {lastUpdated}
                </dd>
              </div>
            </dl>

            {product.software.length > 0 ? (
              <div className="mt-5">
                <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Software
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.software.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-border/80 bg-background px-3 py-1 text-xs font-medium text-muted-foreground"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {product.tags.length > 0 ? (
              <div className="mt-5">
                <p className="flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <Tag className="size-3.5" aria-hidden="true" />
                  Tags
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
