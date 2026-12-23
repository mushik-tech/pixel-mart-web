"use client"

import Image from "next/image"
import {
  motion,
  useReducedMotion,
  type Transition,
} from "motion/react"
import {
  ArrowUpRight,
  Check,
  Command,
  Component,
  FileText,
  Frame,
  Layers,
  MousePointer2,
  Shapes,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react"

import { cn } from "@/lib/utils"

const iconSet = [
  Layers,
  MousePointer2,
  Sparkles,
  Frame,
  Component,
  Command,
  Shapes,
  Star,
]

const chartBars = [38, 52, 44, 68, 58, 82, 72]

const templateRows = [
  { label: "Launch checklist", done: true },
  { label: "Client hub", done: true },
  { label: "Weekly review", done: false },
]

/**
 * Decorative hero collage previewing several digital asset types: a UI kit
 * dashboard, a 3D pack, an icon library, and a Notion-style template.
 */
export function HeroPreview() {
  const shouldReduceMotion = useReducedMotion()

  function floatTransition(delay: number, duration: number): Transition | undefined {
    if (shouldReduceMotion) {
      return undefined
    }

    return {
      duration,
      delay,
      repeat: Infinity,
      ease: "easeInOut",
    }
  }

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-[390px] w-full max-w-[540px] select-none sm:h-[460px] lg:h-[500px] xl:h-[540px]"
    >
      <div className="absolute -right-10 top-8 size-64 rounded-full bg-violet/25 blur-3xl" />
      <div className="absolute -left-12 bottom-4 size-56 rounded-full bg-brand/15 blur-3xl" />

      {/* Verified payments pill */}
      <motion.div
        className="absolute left-0 top-0 z-30 hidden items-center gap-1.5 rounded-full border border-white/20 bg-white/95 px-3 py-1.5 text-[0.6rem] font-semibold text-ink shadow-xl sm:inline-flex"
        animate={shouldReduceMotion ? undefined : { y: [0, -5, 0] }}
        transition={floatTransition(0.2, 6)}
      >
        <ShieldCheck className="size-3.5 text-violet" />
        Verified BDT checkout
      </motion.div>

      {/* UI kit dashboard card */}
      <motion.div
        className="absolute left-0 top-[11%] z-20 w-[64%] max-w-[335px] -rotate-[3deg]"
        animate={shouldReduceMotion ? undefined : { y: [0, -8, 0] }}
        transition={floatTransition(0.3, 7)}
      >
        <div className="rounded-[1.6rem] border border-black/5 bg-[#fffdf8] p-3 text-ink shadow-[0_34px_65px_-26px_rgba(0,0,0,0.7)] sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-coral" />
              <span className="size-2 rounded-full bg-amber-300" />
              <span className="size-2 rounded-full bg-brand" />
            </div>
            <span className="font-mono text-[0.52rem] uppercase tracking-[0.14em] text-ink/45">
              nova / dashboard
            </span>
          </div>

          <div className="mt-3 grid grid-cols-[minmax(0,0.28fr)_minmax(0,1fr)] gap-2.5 rounded-2xl bg-[#f2eee6] p-2.5">
            <div className="flex flex-col gap-1.5 rounded-xl bg-ink p-2 text-white">
              <span className="mb-1 grid size-5 place-items-center rounded-md bg-brand text-[0.55rem] font-bold text-ink">
                N
              </span>
              <span className="h-1 w-full rounded-full bg-brand" />
              <span className="h-1 w-4/5 rounded-full bg-white/25" />
              <span className="h-1 w-3/5 rounded-full bg-white/15" />
              <span className="h-1 w-4/5 rounded-full bg-white/15" />
              <span className="mt-auto h-4 rounded-md bg-white/10" />
            </div>

            <div className="min-w-0">
              <div className="flex gap-1.5">
                <div className="flex-1 rounded-lg bg-white p-1.5">
                  <p className="text-[0.44rem] uppercase tracking-wider text-ink/40">
                    Revenue
                  </p>
                  <p className="font-display text-[0.68rem] font-bold leading-tight">
                    ৳84.2k
                  </p>
                </div>
                <div className="flex-1 rounded-lg bg-[#ede9ff] p-1.5">
                  <p className="text-[0.44rem] uppercase tracking-wider text-ink/40">
                    Orders
                  </p>
                  <p className="font-display text-[0.68rem] font-bold leading-tight">
                    1,240
                  </p>
                </div>
              </div>

              <div className="mt-1.5 rounded-lg bg-white p-2">
                <div className="flex h-9 items-end gap-1 sm:h-11">
                  {chartBars.map((height, index) => (
                    <span
                      key={`${height}-${index}`}
                      className={cn(
                        "flex-1 rounded-t-[3px]",
                        index === 5
                          ? "bg-violet"
                          : index === 3
                            ? "bg-brand"
                            : "bg-ink/10"
                      )}
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 px-0.5">
            <div className="min-w-0">
              <p className="truncate font-display text-[0.78rem] font-semibold leading-tight sm:text-[0.84rem]">
                Nova Dashboard UI Kit
              </p>
              <p className="text-[0.55rem] text-ink/50 sm:text-[0.6rem]">
                UI Kit · 48 components
              </p>
            </div>
            <span className="hidden shrink-0 rounded-full bg-ink px-2.5 py-1 text-[0.58rem] font-semibold text-white sm:inline-flex">
              ৳2,490
            </span>
          </div>
        </div>
      </motion.div>

      {/* 3D asset card */}
      <motion.div
        className="absolute right-0 top-0 z-10 w-[44%] max-w-[232px] rotate-[4deg]"
        animate={shouldReduceMotion ? undefined : { y: [0, 9, 0] }}
        transition={floatTransition(0.9, 8)}
      >
        <div className="relative overflow-hidden rounded-[1.6rem] border border-white/15 bg-ink-soft shadow-[0_30px_60px_-24px_rgba(0,0,0,0.85)]">
          <div className="relative aspect-[4/5]">
            <Image
              src="/images/products/3d-shapes.jpg"
              alt=""
              fill
              sizes="(min-width: 1024px) 232px, 42vw"
              className="object-cover"
              preload
              fetchPriority="high"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" />
            <span className="absolute right-2.5 top-2.5 rounded-full bg-white/15 px-2 py-1 text-[0.5rem] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-md sm:text-[0.55rem]">
              3D Assets
            </span>
            <div className="absolute inset-x-3 bottom-3 flex items-end justify-end gap-3">
              <div className="text-right">
                <p className="text-[0.5rem] uppercase tracking-[0.14em] text-white/55 sm:text-[0.55rem]">
                  Orbit pack
                </p>
                <p className="font-display text-[0.76rem] font-semibold text-white sm:text-[0.86rem]">
                  3D Shapes
                </p>
              </div>
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-ink sm:size-7">
                <ArrowUpRight className="size-3.5" />
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Icon pack card */}
      <motion.div
        className="absolute bottom-0 left-[2%] z-30 w-[49%] max-w-[238px] rotate-[2deg]"
        animate={shouldReduceMotion ? undefined : { y: [0, -7, 0] }}
        transition={floatTransition(0.5, 6.5)}
      >
        <div className="rounded-[1.5rem] border border-black/5 bg-[#fffdf8] p-3 text-ink shadow-[0_30px_58px_-26px_rgba(0,0,0,0.8)] sm:p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-display text-[0.76rem] font-semibold leading-tight sm:text-[0.82rem]">
                Glyphflow Icons
              </p>
              <p className="text-[0.52rem] text-ink/50 sm:text-[0.56rem]">
                Icon Pack · 1,200 glyphs
              </p>
            </div>
            <span className="hidden shrink-0 rounded-full bg-[#e7f8c6] px-2 py-0.5 text-[0.5rem] font-semibold text-[#38530b] sm:inline-flex">
              SVG
            </span>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-1.5">
            {iconSet.map((Icon, index) => (
              <span
                key={index}
                className={cn(
                  "grid aspect-square place-items-center rounded-lg",
                  index === 1 || index === 6
                    ? "bg-violet text-white"
                    : index === 4
                      ? "bg-brand text-ink"
                      : "bg-[#f2eee6] text-ink/65"
                )}
              >
                <Icon className="size-3.5" />
              </span>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Notion template card */}
      <motion.div
        className="absolute bottom-[2%] right-0 z-20 w-[45%] max-w-[220px] -rotate-[2deg]"
        animate={shouldReduceMotion ? undefined : { y: [0, 8, 0] }}
        transition={floatTransition(1.2, 7.5)}
      >
        <div className="rounded-[1.5rem] border border-white/15 bg-ink-soft/95 p-3 text-white shadow-[0_30px_55px_-24px_rgba(0,0,0,0.9)] backdrop-blur-md sm:p-3.5">
          <div className="flex items-center gap-2">
            <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-coral text-ink">
              <FileText className="size-3.5" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-[0.74rem] font-semibold leading-tight sm:text-[0.8rem]">
                Mintnote OS
              </p>
              <p className="text-[0.52rem] text-white/50 sm:text-[0.56rem]">
                Notion Template
              </p>
            </div>
          </div>

          <div className="mt-3 space-y-1.5">
            {templateRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/5 px-2 py-1.5 text-[0.56rem] text-white/75 sm:text-[0.6rem]"
              >
                <span
                  className={cn(
                    "grid size-3.5 shrink-0 place-items-center rounded-[4px]",
                    row.done
                      ? "bg-brand text-ink"
                      : "border border-white/20"
                  )}
                >
                  {row.done ? <Check className="size-2.5" /> : null}
                </span>
                <span className={cn(!row.done && "text-white/45")}>
                  {row.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
