import { Download, Search, ShieldCheck, type LucideIcon } from "lucide-react"

import { SectionHeading } from "@/components/home/section-heading"
import { Reveal } from "@/components/motion/reveal"

interface Step {
  number: string
  title: string
  description: string
  icon: LucideIcon
}

const steps: Step[] = [
  {
    number: "01",
    title: "Find the right fit",
    description:
      "Search by product, creator, software, asset type, or tag. Compare previews and file details up front.",
    icon: Search,
  },
  {
    number: "02",
    title: "Pay securely in BDT",
    description:
      "Checkout with SSLCOMMERZ. Every payment is verified on our server before an order is marked as paid.",
    icon: ShieldCheck,
  },
  {
    number: "03",
    title: "Download and stay updated",
    description:
      "Access your files instantly from your library. When a creator ships an approved update, previous buyers get it at no extra cost.",
    icon: Download,
  },
]

const highlights = [
  "One-time purchases",
  "Instant access after verification",
  "Free updates for previous buyers",
]

export function HowItWorks() {
  return (
    <section className="border-y border-border/70 bg-secondary/45 py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionHeading
          align="center"
          eyebrow="How it works"
          title={
            <>
              From discovery to download in{" "}
              <span className="text-violet">three steps.</span>
            </>
          }
          description="No subscriptions. No hidden steps. Just a simple, secure flow built for digital goods."
        />

        <div className="relative mt-14">
          <div
            aria-hidden="true"
            className="absolute left-[16.66%] right-[16.66%] top-7 hidden border-t border-dashed border-border md:block"
          />

          <div className="grid gap-10 md:grid-cols-3 md:gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon

              return (
                <Reveal
                  key={step.number}
                  delay={index * 0.1}
                  className="relative text-center"
                >
                  <div className="mx-auto grid size-14 place-items-center rounded-full border border-border bg-card text-card-foreground shadow-[0_10px_24px_-16px_rgba(14,14,17,0.55)]">
                    <Icon className="size-5 text-violet" aria-hidden="true" />
                  </div>
                  <p className="mt-5 font-mono text-[0.66rem] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                    Step {step.number}
                  </p>
                  <h3 className="mt-2.5 font-display text-xl font-semibold tracking-[-0.025em] text-foreground">
                    {step.title}
                  </h3>
                  <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </Reveal>
              )
            })}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-2.5">
          {highlights.map((highlight) => (
            <span
              key={highlight}
              className="rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground"
            >
              {highlight}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
