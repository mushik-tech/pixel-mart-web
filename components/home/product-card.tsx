"use client"

import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { ArrowUpRight, Star } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { resolveAssetUrl } from "@/lib/assets"
import {
  formatBDT,
  formatSalesCount,
  getDiscountPercent,
} from "@/lib/format"
import { cn } from "@/lib/utils"
import type { ExploreProduct } from "@/types/explore"

interface ProductCardProps {
  product: ExploreProduct
  /** Optional trending rank (1-based). Shown instead of the asset-type pill. */
  rank?: number
}

/**
 * Shared product card for Featured and Trending sections. Fields mirror the
 * public product API: thumbnail, name, category, price/discount price, seller
 * name, rating, and a View Details link to the public Product Details page.
 */
export function ProductCard({ product, rank }: ProductCardProps) {
  const shouldReduceMotion = useReducedMotion()
  const discountPercent = getDiscountPercent(
    product.regularPrice,
    product.discountPrice
  )
  const productHref = `/explore/products/${product.id}`
  const thumbnailUrl =
    resolveAssetUrl(product.thumbnailUrl) ?? "/images/products/ui-dashboard.jpg"
  const avatarUrl = resolveAssetUrl(product.seller.avatarUrl)

  return (
    <motion.article
      whileHover={shouldReduceMotion ? undefined : { y: -6 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="group h-full"
    >
      <div className="flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-border/80 bg-card shadow-[0_18px_40px_-34px_rgba(14,14,17,0.55)] transition-shadow duration-300 group-hover:shadow-[0_30px_55px_-32px_rgba(14,14,17,0.5)]">
        <Link
          href={productHref}
          aria-label={`View details for ${product.name}`}
          className="relative block aspect-[16/10] overflow-hidden bg-secondary outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/60"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={thumbnailUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.045]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent opacity-75 transition-opacity duration-300 group-hover:opacity-95" />

          <span className="absolute left-3 top-3 inline-flex max-w-[70%] items-center gap-1.5 truncate rounded-full bg-white/92 px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-ink shadow-sm backdrop-blur">
            {rank ? (
              <>
                <span className="text-violet">#{rank}</span>
                Trending
              </>
            ) : (
              product.assetType ?? product.category.name
            )}
          </span>

          {discountPercent > 0 ? (
            <span className="absolute right-3 top-3 rounded-full bg-coral px-2.5 py-1 text-[0.65rem] font-bold text-ink shadow-sm">
              -{discountPercent}%
            </span>
          ) : null}

          <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-ink/70 px-2.5 py-1 text-[0.6rem] font-semibold text-white backdrop-blur">
            {product.fileType}
          </span>
        </Link>

        <div className="flex flex-1 flex-col p-4">
          <p className="truncate text-[0.64rem] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            {product.category.name}
          </p>

          <Link
            href={productHref}
            className="mt-1.5 block rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <h3 className="line-clamp-2 min-h-[2.65rem] font-display text-[1.05rem] font-semibold leading-[1.25] tracking-[-0.025em] text-card-foreground">
              {product.name}
            </h3>
          </Link>

          <div className="mt-2.5 flex items-center gap-2">
            {avatarUrl ? (
              <span className="relative size-5 shrink-0 overflow-hidden rounded-full border border-border bg-secondary">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={avatarUrl}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover"
                />
              </span>
            ) : (
              <span className="grid size-5 shrink-0 place-items-center rounded-full border border-border bg-secondary text-[0.6rem] font-bold text-muted-foreground">
                {product.seller.storeName.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="truncate text-[0.78rem] font-medium text-card-foreground/80">
              {product.seller.storeName}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[0.72rem] text-muted-foreground">
            <span className="inline-flex items-center gap-1 font-semibold text-card-foreground">
              <Star
                className="size-3.5 fill-amber-400 text-amber-400"
                aria-hidden="true"
              />
              {product.ratingSummary.average.toFixed(1)}
            </span>
            <span>({product.ratingSummary.count})</span>
            <span
              aria-hidden="true"
              className="size-1 rounded-full bg-border"
            />
            <span>{formatSalesCount(product.salesCount)} sales</span>
          </div>

          <div className="mt-auto pt-3.5">
            <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                <span className="font-display text-[1.15rem] font-bold tracking-[-0.03em] text-card-foreground">
                  {formatBDT(product.effectivePrice)}
                </span>
                {product.discountPrice !== null ? (
                  <span className="text-[0.68rem] text-muted-foreground line-through">
                    {formatBDT(product.regularPrice)}
                  </span>
                ) : null}
              </div>

              <Link
                href={productHref}
                aria-label={`View details for ${product.name}`}
                className={cn(
                  buttonVariants({
                    variant: "outline",
                    className:
                      "h-9 shrink-0 gap-1 rounded-full border-border/90 px-3 text-[0.72rem] font-semibold text-foreground hover:border-foreground hover:bg-foreground hover:text-background",
                  })
                )}
              >
                View Details
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
