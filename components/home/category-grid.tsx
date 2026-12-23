import Link from "next/link"
import {
  ArrowUpRight,
  Box,
  Clapperboard,
  Code2,
  LayoutTemplate,
  MonitorSmartphone,
  NotebookPen,
  Shapes,
  Type,
  type LucideIcon,
} from "lucide-react"

import { SectionHeading } from "@/components/home/section-heading"
import { HoverLift } from "@/components/motion/hover-lift"
import { Reveal } from "@/components/motion/reveal"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type {
  CategoryIconKey,
  CategoryTone,
  HomeCategory,
} from "@/types/homepage"

const categoryIcons: Record<CategoryIconKey, LucideIcon> = {
  layout: LayoutTemplate,
  shapes: Shapes,
  box: Box,
  type: Type,
  devices: MonitorSmartphone,
  notes: NotebookPen,
  code: Code2,
  media: Clapperboard,
}

const categoryTones: Record<
  CategoryTone,
  { icon: string; hover: string }
> = {
  violet: {
    icon: "bg-[#ece8ff] text-[#5b3df5] dark:bg-[#2a2250] dark:text-[#b8a8ff]",
    hover: "group-hover:border-[#7c5cff]/45",
  },
  lime: {
    icon: "bg-[#e8f9c4] text-[#3d5a0a] dark:bg-[#26350f] dark:text-brand",
    hover: "group-hover:border-brand/60",
  },
  coral: {
    icon: "bg-[#ffe6de] text-[#c2411f] dark:bg-[#3b1e17] dark:text-[#ff9b80]",
    hover: "group-hover:border-coral/50",
  },
  sky: {
    icon: "bg-[#e2f3ff] text-[#12699e] dark:bg-[#142c3c] dark:text-sky",
    hover: "group-hover:border-sky/50",
  },
  rose: {
    icon: "bg-[#ffe4ed] text-[#b4305d] dark:bg-[#3a1a27] dark:text-[#ff9fbe]",
    hover: "group-hover:border-pink-400/50",
  },
  amber: {
    icon: "bg-[#fff0cf] text-[#995c07] dark:bg-[#362811] dark:text-[#f7c665]",
    hover: "group-hover:border-amber-400/50",
  },
  mint: {
    icon: "bg-[#dff7ed] text-[#116b50] dark:bg-[#123027] dark:text-[#7fe3c2]",
    hover: "group-hover:border-emerald-400/50",
  },
  indigo: {
    icon: "bg-[#e7e9ff] text-[#3d49b8] dark:bg-[#1d2245] dark:text-[#9aa5ff]",
    hover: "group-hover:border-indigo-400/50",
  },
}

interface CategoryGridProps {
  categories: HomeCategory[]
}

export function CategoryGrid({ categories }: CategoryGridProps) {
  return (
    <section id="categories" className="py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionHeading
          eyebrow="Explore the catalog"
          title={
            <>
              Find your next{" "}
              <span className="text-violet">building block.</span>
            </>
          }
          description="From first wireframe to final launch, browse focused collections made for the way modern digital products come together."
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
              Browse everything
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
          {categories.map((category, index) => {
            const Icon = categoryIcons[category.icon]
            const tone = categoryTones[category.tone]

            return (
              <Reveal
                key={category._id}
                delay={Math.min(index * 0.045, 0.25)}
                className="h-full"
              >
                <HoverLift>
                  <Link
                    href={`/explore?category=${category.slug}`}
                    className={cn(
                      "group flex h-full flex-col rounded-[1.4rem] border border-border/80 bg-card p-5 shadow-[0_14px_34px_-30px_rgba(14,14,17,0.55)] transition-[border-color,box-shadow] duration-300 hover:shadow-[0_24px_44px_-30px_rgba(14,14,17,0.55)]",
                      tone.hover
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={cn(
                          "grid size-11 place-items-center rounded-2xl transition-transform duration-300 group-hover:-rotate-6",
                          tone.icon
                        )}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <ArrowUpRight
                        className="size-4 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                        aria-hidden="true"
                      />
                    </div>

                    <h3 className="mt-5 font-display text-[1.05rem] font-semibold leading-tight tracking-[-0.02em] text-card-foreground">
                      {category.name}
                    </h3>
                    <p className="mt-2 flex-1 text-[0.82rem] leading-6 text-muted-foreground">
                      {category.description}
                    </p>

                    <p className="mt-5 border-t border-border/70 pt-3 text-xs font-medium text-muted-foreground">
                      <span className="font-semibold text-card-foreground">
                        {category.productCount}
                      </span>{" "}
                      products
                    </p>
                  </Link>
                </HoverLift>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
