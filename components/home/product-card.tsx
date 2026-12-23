"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { ArrowUpRight, Star } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  formatBDT,
  formatSalesCount,
  getDiscountPercent,
} from "@/lib/format"
import { cn } from "@/lib/utils"
import type { HomeProduct } from "@/types/homepage"

interface ProductCardProps {
  product: HomeProduct
  /** Optional trending rank (1-based). Shown instead of the asset-type pill. */
  rank?: number
}

/**
 * Shared product card for Featured and Trending sections. Card fields mirror
 * FR-SITE-08/FR-SITE-10: thumbnail, name, category, price/discount, seller,
 * rating, and a View Details action.
 */
export function ProductCard({ product, rank }: ProductCardProps) {
  const shouldReduceMotion = useReducedMotion()
  const discountPercent = getDiscountPercent(
    product.regularPrice,
    product.discountPrice
  )
  const productHref = `/explore/products/${product.slug}`

  return (
    <motion.article
      whileHover={shouldReduceMotion ? undefined : { y: -6 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="group h-full"
    >
      <div className="flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-border/80 bg-card shadow-[0_18px_40px_-34px_rgba(14,14,17,0.55)] transition-shadow duration-300 group-hover:shadow-[0_30px_55px_-32px_rgba(14,14,17,0.5)]">
        <Link
          href={productHref}
          aria-label={`View details for ${product.name}`}
          className="relative block aspect-[4/3] overflow-hidden bg-secondary outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/60"
        >
          <Image
            src={product.thumbnailUrl}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 31vw, (min-width: 640px) 48vw, 92vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.045]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent opacity-75 transition-opacity duration-300 group-hover:opacity-95" />

          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink shadow-sm backdrop-blur">
            {rank ? (
              <>
                <span className="text-violet">#{rank}</span>
                Trending
              </>
            ) : (
              product.assetType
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

        <div className="flex flex-1 flex-col p-5">
          <p className="text-[0.66rem] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            {product.category.name}
          </p>

          <Link
            href={productHref}
            className="mt-2 block rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <h3 className="line-clamp-2 min-h-[3.1rem] font-display text-[1.12rem] font-semibold leading-[1.3] tracking-[-0.025em] text-card-foreground">
              {product.name}
            </h3>
          </Link>

          <div className="mt-3 flex items-center gap-2">
            <span className="relative size-6 shrink-0 overflow-hidden rounded-full border border-border bg-secondary">
              <Image
                src={product.seller.avatarUrl}
                alt=""
                fill
                sizes="24px"
                className="object-cover"
              />
            </span>
            <span className="truncate text-[0.82rem] font-medium text-card-foreground/80">
              {product.seller.storeName}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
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

          <div className="mt-auto pt-5">
            <div className="border-t border-border/70 pt-4">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-display text-[1.3rem] font-bold tracking-[-0.03em] text-card-foreground">
                  {formatBDT(product.effectivePrice)}
                </span>
                {product.discountPrice !== null ? (
                  <span className="text-xs text-muted-foreground line-through">
                    {formatBDT(product.regularPrice)}
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-[0.68rem] text-muted-foreground">
                One-time purchase
              </p>
            </div>

            <Link
              href={productHref}
              className={cn(
                buttonVariants({
                  variant: "outline",
                  className:
                    "mt-4 h-10 w-full rounded-full border-border/90 text-[0.82rem] font-semibold text-foreground hover:border-foreground hover:bg-foreground hover:text-background",
                })
              )}
            >
              View Details
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
