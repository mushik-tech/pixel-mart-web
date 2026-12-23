import type { ReactNode } from "react"
import {
  Download,
  Package,
  ShieldCheck,
  Sparkles,
  Store,
  UserPlus,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"

type AuthVariant = "login" | "register"

interface AuthFeature {
  icon: LucideIcon
  title: string
  description: string
}

interface AuthCopy {
  eyebrow: string
  heading: ReactNode
  description: string
  features: AuthFeature[]
  tags: string[]
}

interface AuthShellProps {
  variant: AuthVariant
  children: ReactNode
}

const authCopy: Record<AuthVariant, AuthCopy> = {
  login: {
    eyebrow: "Buyer account",
    heading: (
      <>
        Pick up right where you{" "}
        <span className="text-violet">left off.</span>
      </>
    ),
    description:
      "Log in to open your purchase library, review the assets you use, and keep up with updates from independent creators.",
    features: [
      {
        icon: Download,
        title: "Instant access",
        description:
          "Re-download every purchase and grab new versions at no extra cost.",
      },
      {
        icon: ShieldCheck,
        title: "One secure account",
        description:
          "Checkout, reviews, and notifications stay tied to a single buyer profile.",
      },
      {
        icon: Sparkles,
        title: "Built for creators",
        description:
          "Shop UI kits, templates, 3D packs, fonts, and tools — pay in BDT.",
      },
    ],
    tags: ["UI Kits", "Templates", "3D Assets", "Fonts", "Tools"],
  },
  register: {
    eyebrow: "Create account",
    heading: (
      <>
        Your next project starts{" "}
        <span className="text-violet">right here.</span>
      </>
    ),
    description:
      "Create a free buyer account to check out securely in BDT, keep every purchase in one library, and apply to sell whenever you are ready.",
    features: [
      {
        icon: UserPlus,
        title: "Buyer from day one",
        description:
          "Every new account starts as a Buyer — no plan selection, no setup fees.",
      },
      {
        icon: Package,
        title: "Your assets in one place",
        description:
          "Purchases, receipts, reviews, and product updates live in your dashboard.",
      },
      {
        icon: Store,
        title: "Ready to sell later?",
        description:
          "Apply to become a seller from the same account whenever you want.",
      },
    ],
    tags: ["Free to join", "Secure BDT checkout", "Instant downloads"],
  },
}

export function AuthShell({ variant, children }: AuthShellProps) {
  const copy = authCopy[variant]

  return (
    <section className="relative overflow-hidden px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-24 right-[6%] size-80 rounded-full bg-violet/10 blur-3xl" />
        <div className="absolute -bottom-28 left-[2%] size-72 rounded-full bg-brand/25 blur-3xl dark:bg-brand/10" />
        <div className="dot-grid-ink absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)] dark:opacity-20" />
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:gap-14 xl:gap-20">
        <Reveal className="hidden lg:block">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-brand shadow-[0_0_10px_2px_rgba(200,245,96,0.6)]"
              />
              {copy.eyebrow}
            </div>

            <p className="mt-5 font-display text-4xl font-semibold leading-[0.98] tracking-[-0.05em] text-foreground text-balance xl:text-[3.4rem]">
              {copy.heading}
            </p>

            <p className="mt-5 max-w-lg text-[0.98rem] leading-7 text-muted-foreground">
              {copy.description}
            </p>

            <ul className="mt-8 space-y-3.5">
              {copy.features.map((feature) => (
                <li key={feature.title} className="flex items-start gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-border bg-card text-violet shadow-[0_10px_24px_-18px_rgba(14,14,17,0.55)]">
                    <feature.icon className="size-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {feature.title}
                    </p>
                    <p className="mt-0.5 text-sm leading-6 text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-2">
              {copy.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border bg-card/80 px-3 py-1.5 text-xs font-medium text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal
          delay={0.08}
          y={18}
          className="mx-auto w-full max-w-[30rem] lg:mx-0 lg:justify-self-end"
        >
          {children}
        </Reveal>
      </div>
    </section>
  )
}
