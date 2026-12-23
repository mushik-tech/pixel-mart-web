import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, MapPin, Star } from "lucide-react"

import { SectionHeading } from "@/components/home/section-heading"
import { HoverLift } from "@/components/motion/hover-lift"
import { Reveal } from "@/components/motion/reveal"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { HomeCreator } from "@/types/homepage"

interface FeaturedCreatorsProps {
  creators: HomeCreator[]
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

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:mt-12 xl:grid-cols-4">
          {creators.map((creator, index) => (
            <Reveal
              key={creator._id}
              delay={Math.min(index * 0.06, 0.24)}
              className="h-full"
            >
              <HoverLift>
                <article className="flex h-full flex-col rounded-[1.6rem] border border-border/80 bg-card p-6 shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)] transition-shadow duration-300 hover:shadow-[0_28px_50px_-32px_rgba(14,14,17,0.5)]">
                  <div className="flex items-start justify-between gap-3">
                    <span className="relative size-[68px] shrink-0 overflow-hidden rounded-[1.35rem] border border-border bg-secondary shadow-sm">
                      <Image
                        src={creator.avatarUrl}
                        alt={`${creator.storeName} profile`}
                        fill
                        sizes="68px"
                        className="object-cover"
                      />
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/60 px-2.5 py-1 text-[0.65rem] font-medium text-muted-foreground">
                      <MapPin className="size-3" aria-hidden="true" />
                      {creator.location}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-[1.2rem] font-semibold leading-tight tracking-[-0.025em] text-card-foreground">
                    {creator.storeName}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-muted-foreground">
                    by {creator.ownerName}
                  </p>

                  <p className="mt-4 text-sm leading-6 text-muted-foreground">
                    {creator.bio}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {creator.specialties.map((specialty) => (
                      <span
                        key={specialty}
                        className="rounded-full bg-secondary px-2.5 py-1 text-[0.65rem] font-medium text-muted-foreground"
                      >
                        {specialty}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto pt-6">
                    <div className="grid grid-cols-2 gap-3 border-t border-border/70 pt-4">
                      <div>
                        <p className="font-display text-[1.35rem] font-bold leading-none tracking-[-0.03em] text-card-foreground">
                          {creator.productCount}
                        </p>
                        <p className="mt-1.5 text-[0.68rem] text-muted-foreground">
                          published products
                        </p>
                      </div>
                      <div>
                        <p className="inline-flex items-center gap-1 font-display text-[1.35rem] font-bold leading-none tracking-[-0.03em] text-card-foreground">
                          <Star
                            className="size-4 fill-amber-400 text-amber-400"
                            aria-hidden="true"
                          />
                          {creator.ratingAverage.toFixed(1)}
                        </p>
                        <p className="mt-1.5 text-[0.68rem] text-muted-foreground">
                          average rating
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/explore?creator=${creator.slug}`}
                      className={cn(
                        buttonVariants({
                          variant: "outline",
                          className:
                            "mt-4 h-10 w-full rounded-full border-border/90 text-[0.82rem] font-semibold hover:border-foreground hover:bg-foreground hover:text-background",
                        })
                      )}
                    >
                      View store
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </HoverLift>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
