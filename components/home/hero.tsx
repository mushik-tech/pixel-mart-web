import Link from "next/link"
import {
  ArrowUpRight,
  BadgePercent,
  Download,
  ShieldCheck,
} from "lucide-react"

import { HeroPreview } from "@/components/home/hero-preview"
import { HeroSearch } from "@/components/home/hero-search"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface HeroProps {
  searchSuggestions: string[]
}

export function Hero({ searchSuggestions }: HeroProps) {
  return (
    <section className="px-3 pt-3 sm:px-5 sm:pt-5 lg:px-7 lg:pt-6">
      <div className="relative mx-auto max-w-[1440px] overflow-hidden rounded-[2rem] bg-ink text-white sm:rounded-[2.5rem]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -right-24 -top-28 size-[30rem] rounded-full bg-violet/25 blur-[110px]" />
          <div className="absolute -bottom-40 left-[-6rem] size-[28rem] rounded-full bg-brand/10 blur-[120px]" />
          <div className="dot-grid absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_78%)]" />
        </div>

        <div className="relative grid items-center gap-10 px-6 pb-14 pt-12 sm:px-10 sm:pb-16 sm:pt-16 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8 lg:px-14 lg:pb-20 lg:pt-20 xl:px-20">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-white/70 backdrop-blur">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-brand shadow-[0_0_12px_2px_rgba(200,245,96,0.65)]"
              />
              Independent creators · Instant downloads
            </div>

            <h1 className="mt-6 max-w-[13ch] font-display text-[2.8rem] font-semibold leading-[0.96] tracking-[-0.055em] text-balance sm:text-6xl lg:text-[4rem] xl:text-[4.65rem]">
              Big ideas start with small{" "}
              <span className="relative inline-block text-brand">
                pixels.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 14"
                  fill="none"
                  className="absolute -bottom-2 left-0 h-3 w-full text-violet sm:-bottom-3"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M3 9.5C39 3.5 86 3 177 7.5"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-[0.98rem] leading-7 text-white/65 sm:text-base">
              PixelMart is a curated marketplace for UI kits, templates, 3D
              assets, fonts, and tools from independent creators — pay securely
              in BDT and download in seconds.
            </p>

            <div className="mt-8 max-w-xl">
              <HeroSearch suggestions={searchSuggestions} />
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/explore"
                className={cn(
                  buttonVariants({
                    size: "lg",
                    className:
                      "h-12 rounded-full px-6 text-[0.95rem] font-semibold",
                  })
                )}
              >
                Explore all products
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/become-a-seller"
                className={cn(
                  buttonVariants({
                    variant: "inverse",
                    size: "lg",
                    className:
                      "h-12 rounded-full px-6 text-[0.95rem] font-semibold",
                  })
                )}
              >
                Become a seller
              </Link>
            </div>

            <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-white/55">
              <li className="flex items-center gap-2">
                <ShieldCheck
                  className="size-4 text-brand"
                  aria-hidden="true"
                />
                SSLCOMMERZ secured payments
              </li>
              <li className="flex items-center gap-2">
                <Download className="size-4 text-brand" aria-hidden="true" />
                Instant delivery
              </li>
              <li className="flex items-center gap-2">
                <BadgePercent
                  className="size-4 text-brand"
                  aria-hidden="true"
                />
                10% flat commission
              </li>
            </ul>
          </div>

          <div className="relative z-10">
            <HeroPreview />
          </div>
        </div>
      </div>
    </section>
  )
}
