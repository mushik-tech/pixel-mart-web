import Link from "next/link"
import {
  ArrowUpRight,
  BadgePercent,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function SellerCta() {
  return (
    <section className="px-5 pb-20 sm:px-8 sm:pb-24 lg:px-10 lg:pb-28">
      <Reveal>
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.25rem] bg-brand px-6 py-12 text-ink sm:px-10 sm:py-14 lg:px-16 lg:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="dot-grid-ink absolute inset-0 opacity-45 [mask-image:linear-gradient(to_left,black,transparent_65%)]" />
            <div className="absolute -right-16 -top-20 size-64 rounded-full border-[28px] border-ink/10" />
            <div className="absolute -bottom-20 right-24 size-44 rounded-full bg-violet/20 blur-2xl" />
            <div className="absolute left-5 top-5 grid grid-cols-3 gap-1.5 opacity-15">
              {Array.from({ length: 9 }, (_, index) => (
                <span
                  key={index}
                  className="size-2.5 rounded-[3px] bg-ink"
                />
              ))}
            </div>
          </div>

          <div className="relative grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-14">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-ink/5 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ink/70">
                <Sparkles className="size-3.5" aria-hidden="true" />
                For creators
              </span>

              <h2 className="mt-5 max-w-[15ch] font-display text-4xl font-semibold leading-[1.02] tracking-[-0.045em] text-balance sm:text-5xl lg:text-[3.4rem]">
                Turn what you make into what you sell.
              </h2>

              <p className="mt-5 max-w-lg text-[0.98rem] leading-7 text-ink/70">
                Open your storefront, reach buyers across Bangladesh, and keep
                90% of every sale. PixelMart handles discovery, secure
                payments, and digital delivery.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/become-a-seller"
                  className={cn(
                    buttonVariants({
                      variant: "ink",
                      size: "lg",
                      className:
                        "h-12 rounded-full px-6 text-[0.95rem] font-semibold",
                    })
                  )}
                >
                  Become a seller
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/become-a-seller#how-selling-works"
                  className={cn(
                    buttonVariants({
                      variant: "outline",
                      size: "lg",
                      className:
                        "h-12 rounded-full border-ink/20 bg-transparent px-6 text-[0.95rem] font-semibold text-ink hover:border-ink/35 hover:bg-ink/5 hover:text-ink dark:border-ink/20 dark:bg-transparent dark:hover:bg-ink/5",
                    })
                  )}
                >
                  How selling works
                </Link>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.6rem] border border-ink/10 bg-[#fffdf8] p-6 shadow-[0_24px_50px_-30px_rgba(14,14,17,0.55)] sm:col-span-2">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="font-display text-6xl font-bold leading-none tracking-[-0.055em]">
                      90%
                    </p>
                    <p className="mt-2 text-sm font-medium text-ink/65">
                      of every sale stays with you
                    </p>
                  </div>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-brand">
                    <BadgePercent className="size-5" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-4 border-t border-ink/10 pt-4 text-xs leading-5 text-ink/55">
                  Calculated from the actual discounted amount paid, with a flat
                  10% platform commission.
                </p>
              </div>

              <div className="rounded-[1.4rem] border border-ink/10 bg-ink p-5 text-white">
                <ShieldCheck
                  className="size-5 text-brand"
                  aria-hidden="true"
                />
                <p className="mt-5 font-display text-base font-semibold">
                  Secure BDT checkout
                </p>
                <p className="mt-1.5 text-xs leading-5 text-white/55">
                  Payments verified server-side through SSLCOMMERZ.
                </p>
              </div>

              <div className="rounded-[1.4rem] border border-ink/10 bg-[#fffdf8] p-5">
                <Zap className="size-5 text-violet" aria-hidden="true" />
                <p className="mt-5 font-display text-base font-semibold">
                  Instant delivery
                </p>
                <p className="mt-1.5 text-xs leading-5 text-ink/55">
                  Buyers get access as soon as payment is verified — and when
                  you ship approved updates.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
