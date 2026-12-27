import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { SectionHeading } from "@/components/home/section-heading"
import { HoverLift } from "@/components/motion/hover-lift"
import { Reveal } from "@/components/motion/reveal"
import { buttonVariants } from "@/components/ui/button"
import { resolveAssetUrl } from "@/lib/assets"
import { cn } from "@/lib/utils"
import type { FeaturedCreator } from "@/types/homepage"

interface FeaturedCreatorsProps {
  creators: FeaturedCreator[]
}

export function FeaturedCreators({ creators }: FeaturedCreatorsProps) {
  return (
    <section className="py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionHeading
          eyebrow="Meet the makers"
          title={
            <>
              Independent creators,{" "}
              <span className="text-violet">exceptional work.</span>
            </>
          }
          description="Small studios and solo makers building the assets modern products are made of — each with a storefront you can explore."
          action={
            <Link
              href="/explore"
              className={cn(
                buttonVariants({
                  variant: "outline",
                  className:
                    "h-10 rounded-full bg-card px-4 text-sm font-semibold dark:bg-transparent",
                })
              )}
            >
              Explore their work
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        />

        {creators.length === 0 ? (
          <p className="mt-10 rounded-[1.4rem] border border-dashed border-border/80 bg-card/60 px-6 py-12 text-center text-sm text-muted-foreground">
            Featured creators will appear here as sellers publish products.
          </p>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:mt-12 xl:grid-cols-4">
            {creators.map((creator, index) => {
              const avatarUrl = resolveAssetUrl(creator.avatarUrl)
              return (
                <Reveal
                  key={creator.id}
                  delay={Math.min(index * 0.06, 0.24)}
                  className="h-full"
                >
                  <HoverLift>
                    <article className="flex h-full flex-col rounded-[1.6rem] border border-border/80 bg-card p-6 shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)] transition-shadow duration-300 hover:shadow-[0_28px_50px_-32px_rgba(14,14,17,0.5)]">
                      <div className="flex items-start gap-4">
                        {avatarUrl ? (
                          <span className="relative size-[68px] shrink-0 overflow-hidden rounded-[1.35rem] border border-border bg-secondary shadow-sm">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={avatarUrl}
                              alt={`${creator.storeName} profile`}
                              loading="lazy"
                              decoding="async"
                              className="size-full object-cover"
                            />
                          </span>
                        ) : (
                          <span className="grid size-[68px] shrink-0 place-items-center rounded-[1.35rem] border border-border bg-secondary font-display text-2xl font-bold text-muted-foreground">
                            {creator.storeName.charAt(0).toUpperCase()}
                          </span>
                        )}
                        <div className="min-w-0">
                          <h3 className="font-display text-[1.2rem] font-semibold leading-tight tracking-[-0.025em] text-card-foreground">
                            {creator.storeName}
                          </h3>
                          {creator.ownerName ? (
                            <p className="mt-1 text-xs font-medium text-muted-foreground">
                              by {creator.ownerName}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      {creator.storeDescription ? (
                        <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted-foreground">
                          {creator.storeDescription}
                        </p>
                      ) : null}

                      <div className="mt-auto pt-6">
                        <div className="border-t border-border/70 pt-4">
                          <p className="font-display text-[1.35rem] font-bold leading-none tracking-[-0.03em] text-card-foreground">
                            {creator.productCount}
                          </p>
                          <p className="mt-1.5 text-[0.68rem] text-muted-foreground">
                            published{" "}
                            {creator.productCount === 1 ? "product" : "products"}
                          </p>
                        </div>

                        <Link
                          href={`/explore?search=${encodeURIComponent(creator.storeName)}`}
                          className={cn(
                            buttonVariants({
                              variant: "outline",
                              className:
                                "mt-4 h-10 w-full rounded-full border-border/90 text-[0.82rem] font-semibold hover:border-foreground hover:bg-foreground hover:text-background",
                            })
                          )}
                        >
                          View store
                          <ArrowUpRight
                            className="size-3.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </article>
                  </HoverLift>
                </Reveal>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
