import Image from "next/image"
import {
  BadgePercent,
  Eye,
  ShieldCheck,
  Zap,
  type LucideIcon,
} from "lucide-react"

import { SectionHeading } from "@/components/home/section-heading"
import { Reveal } from "@/components/motion/reveal"
import { cn } from "@/lib/utils"

interface WhyChooseProps {
  reviewerAvatars: string[]
}

interface Feature {
  title: string
  description: string
  icon: LucideIcon
  iconWrap: string
  highlight?: boolean
}

const features: Feature[] = [
  {
    title: "Secure BDT payments",
    description:
      "Pay through SSLCOMMERZ with server-side verification. Every order is confirmed before it counts as a sale.",
    icon: ShieldCheck,
    iconWrap: "bg-ink text-brand",
    highlight: true,
  },
  {
    title: "Instant digital delivery",
    description:
      "Files unlock in your library the moment payment is verified, so you can get straight to creating.",
    icon: Zap,
    iconWrap: "bg-violet/10 text-violet dark:bg-violet/20",
  },
  {
    title: "Creator-friendly economics",
    description:
      "Sellers keep 90% of every verified sale. The platform takes a flat 10%, calculated on the actual discounted price.",
    icon: BadgePercent,
    iconWrap: "bg-coral/12 text-[#c2411f] dark:bg-coral/15 dark:text-[#ff9b80]",
  },
  {
    title: "Everything shown upfront",
    description:
      "Previews, file types, sizes, software tags, and verified buyer reviews help you choose with confidence.",
    icon: Eye,
    iconWrap: "bg-sky/15 text-[#12699e] dark:bg-sky/15 dark:text-sky",
  },
]

export function WhyChoose({ reviewerAvatars }: WhyChooseProps) {
  return (
    <section className="pb-20 sm:pb-24 lg:pb-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="relative overflow-hidden rounded-[2.25rem] border border-border/70 bg-card p-6 shadow-[0_28px_60px_-45px_rgba(14,14,17,0.5)] sm:p-10 lg:p-14">
          <div
            aria-hidden="true"
            className="dot-grid-ink pointer-events-none absolute -right-10 -top-10 size-56 opacity-40 [mask-image:radial-gradient(circle_at_top_right,black,transparent_72%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-violet/8 blur-3xl"
          />

          <div className="relative grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-start lg:gap-14">
            <div>
              <SectionHeading
                eyebrow="Why PixelMart"
                title={
                  <>
                    A calmer way to buy and sell{" "}
                    <span className="text-violet">digital work.</span>
                  </>
                }
                description="Secure payments, instant access, and creator-first economics — everything you need to shop or sell with confidence."
              />

              <Reveal className="mt-8">
                <div className="flex items-center gap-4 rounded-2xl border border-border/80 bg-background/70 p-4">
                  <div className="flex shrink-0 -space-x-3">
                    {reviewerAvatars.slice(0, 4).map((avatarUrl, index) => (
                      <span
                        key={avatarUrl}
                        className="relative size-10 overflow-hidden rounded-full border-2 border-card bg-secondary"
                        style={{ zIndex: 4 - index }}
                      >
                        <Image
                          src={avatarUrl}
                          alt=""
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </span>
                    ))}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-card-foreground">
                      1,280+ verified buyers
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                      Real purchases. Honest reviews. No filler.
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {features.map((feature, index) => {
                const Icon = feature.icon

                return (
                  <Reveal
                    key={feature.title}
                    delay={Math.min(index * 0.07, 0.25)}
                    className="h-full"
                  >
                    <article
                      className={cn(
                        "flex h-full flex-col rounded-[1.5rem] p-6",
                        feature.highlight
                          ? "bg-brand text-ink"
                          : "border border-border/80 bg-background/60"
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-11 place-items-center rounded-2xl",
                          feature.iconWrap
                        )}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                      </span>

                      <h3
                        className={cn(
                          "mt-6 font-display text-xl font-semibold leading-tight tracking-[-0.025em]",
                          feature.highlight
                            ? "text-ink"
                            : "text-card-foreground"
                        )}
                      >
                        {feature.title}
                      </h3>
                      <p
                        className={cn(
                          "mt-2.5 text-sm leading-6",
                          feature.highlight
                            ? "text-ink/70"
                            : "text-muted-foreground"
                        )}
                      >
                        {feature.description}
                      </p>
                    </article>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
