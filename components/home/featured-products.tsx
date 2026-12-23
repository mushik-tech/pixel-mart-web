import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { ProductCard } from "@/components/home/product-card"
import { SectionHeading } from "@/components/home/section-heading"
import { Reveal } from "@/components/motion/reveal"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { HomeProduct } from "@/types/homepage"

interface FeaturedProductsProps {
  products: HomeProduct[]
}

export function FeaturedProducts({ products }: FeaturedProductsProps) {
  return (
    <section
      id="featured"
      className="border-y border-border/70 bg-secondary/45 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionHeading
          eyebrow="Curated by PixelMart"
          title={
            <>
              Featured products worth your{" "}
              <span className="text-violet">attention.</span>
            </>
          }
          description="Six standout assets chosen for craft, usefulness, and clean execution — ready to drop into your next project."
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
              View all products
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-6">
          {products.map((product, index) => (
            <Reveal
              key={product._id}
              delay={Math.min(index * 0.06, 0.3)}
              className="h-full"
            >
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
