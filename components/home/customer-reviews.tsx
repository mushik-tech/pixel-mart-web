import Image from "next/image"
import Link from "next/link"
import {
  ArrowUpRight,
  BadgeCheck,
  Quote,
  Star,
} from "lucide-react"

import { SectionHeading } from "@/components/home/section-heading"
import { HoverLift } from "@/components/motion/hover-lift"
import { Reveal } from "@/components/motion/reveal"
import { formatShortDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { HomeReview, HomepageData } from "@/types/homepage"

interface CustomerReviewsProps {
  reviews: HomeReview[]
  summary: HomepageData["reviewSummary"]
}

function RatingStars({
  rating,
  className,
}: {
  rating: number
  className?: string
}) {
  return (
    <div
      role="img"
      aria-label={`${rating} out of 5 stars`}
      className={cn("flex items-center gap-0.5", className)}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={cn(
            "size-3.5",
            index < Math.round(rating)
              ? "fill-amber-400 text-amber-400"
              : "fill-transparent text-border"
          )}
        />
      ))}
    </div>
  )
}

export function CustomerReviews({
  reviews,
  summary,
}: CustomerReviewsProps) {
  return (
    <section id="reviews" className="py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[0.78fr_1.22fr] lg:items-start lg:gap-12">
          <div>
            <SectionHeading
              eyebrow="Verified reviews"
              title={
                <>
                  Loved by buyers who{" "}
                  <span className="text-violet">actually use it.</span>
                </>
              }
              description="Every review comes from a verified purchase, tied to a real product in the marketplace."
            />

            <Reveal className="mt-8">
              <div className="rounded-[1.6rem] border border-border/80 bg-card p-6 shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)]">
                <div className="flex items-end gap-4">
                  <span className="font-display text-6xl font-bold leading-none tracking-[-0.05em] text-card-foreground">
                    {summary.average.toFixed(1)}
                  </span>
                  <div className="pb-1">
                    <RatingStars rating={5} />
                    <p className="mt-2 text-xs text-muted-foreground">
                      from {summary.total.toLocaleString("en-US")}+ verified
                      reviews
                    </p>
                  </div>
                </div>

                <div className="mt-7 space-y-2.5">
                  {summary.distribution.map((row) => (
                    <div
                      key={row.stars}
                      className="flex items-center gap-3 text-xs"
                    >
                      <span className="w-10 shrink-0 text-muted-foreground">
                        {row.stars} star
                      </span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-ink dark:bg-brand"
                          style={{ width: `${row.percent}%` }}
                        />
                      </div>
                      <span className="w-9 shrink-0 text-right font-medium text-card-foreground">
                        {row.percent}%
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-secondary/70 px-3.5 py-3 text-xs leading-5 text-muted-foreground">
                  <BadgeCheck
                    className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>
                    Only buyers with a verified successful purchase can leave a
                    review.
                  </span>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {reviews.map((review, index) => (
              <Reveal
                key={review._id}
                delay={Math.min(index * 0.07, 0.28)}
                className="h-full"
              >
                <HoverLift>
                  <article className="flex h-full flex-col rounded-[1.6rem] border border-border/80 bg-card p-6 shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)] transition-shadow duration-300 hover:shadow-[0_28px_50px_-32px_rgba(14,14,17,0.5)]">
                  <div className="flex items-center justify-between gap-3">
                    <RatingStars rating={review.rating} />
                    <Quote
                      className="size-5 text-border"
                      aria-hidden="true"
                    />
                  </div>

                  <p className="mt-4 flex-1 text-[0.93rem] leading-7 text-card-foreground/90">
                    “{review.comment}”
                  </p>

                  <div className="mt-6 flex items-center gap-3 border-t border-border/70 pt-4">
                    <span className="relative size-10 shrink-0 overflow-hidden rounded-full border border-border bg-secondary">
                      <Image
                        src={review.reviewerAvatarUrl}
                        alt=""
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-card-foreground">
                        {review.reviewerName}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[0.68rem] text-muted-foreground">
                        <BadgeCheck
                          className="size-3.5 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        Verified buyer · {formatShortDate(review.createdAt)}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/explore/products/${review.product.slug}`}
                    className="mt-4 flex items-center gap-3 rounded-2xl border border-border/80 bg-background/60 p-2.5 outline-none transition-colors hover:border-foreground/20 hover:bg-secondary/70 focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-secondary">
                      <Image
                        src={review.product.thumbnailUrl}
                        alt=""
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        Purchased product
                      </span>
                      <span className="mt-0.5 block truncate text-[0.82rem] font-medium text-card-foreground">
                        {review.product.name}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="ml-auto size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </Link>
                  </article>
                </HoverLift>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
