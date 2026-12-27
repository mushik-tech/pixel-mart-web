import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { ProductCard } from "@/components/home/product-card"
import { SectionHeading } from "@/components/home/section-heading"
import { Reveal } from "@/components/motion/reveal"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { ExploreProduct } from "@/types/explore"

interface TrendingProductsProps {
  products: ExploreProduct[]
}

export function TrendingProducts({ products }: TrendingProductsProps) {
  return (
    <section
      id="trending"
      className="relative overflow-hidden bg-ink py-20 text-white sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-32 top-10 size-[26rem] rounded-full bg-violet/20 blur-[120px]" />
        <div className="absolute -right-24 bottom-0 size-[24rem] rounded-full bg-brand/10 blur-[120px]" />
        <div className="dot-grid absolute inset-0 opacity-35 [mask-image:linear-gradient(to_bottom,transparent,black_35%,transparent)]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionHeading
          tone="dark"
          eyebrow="Moving fast this week"
          title={
            <>
              Trending <span className="text-brand">right now.</span>
            </>
          }
          description="The assets buyers are picking up most, ranked by verified sales — a quick snapshot of what the community is loving."
          action={
            <Link
              href="/explore?sort=best_selling"
              className={cn(
                buttonVariants({
                  variant: "inverse",
                  className: "h-10 rounded-full px-4 text-sm font-semibold",
                })
              )}
            >
              See what&apos;s popular
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        />

        {products.length === 0 ? (
          <p className="mt-10 rounded-[1.4rem] border border-dashed border-white/20 bg-white/5 px-6 py-12 text-center text-sm text-white/70">
            Trending products will appear here once buyers start purchasing.
          </p>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-12 xl:grid-cols-4">
            {products.map((product, index) => (
              <Reveal
                key={product.id}
                delay={Math.min(index * 0.07, 0.28)}
                className="h-full"
              >
                <ProductCard product={product} rank={index + 1} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
