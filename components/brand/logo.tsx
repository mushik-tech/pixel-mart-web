import Link from "next/link"

import { cn } from "@/lib/utils"

interface LogoProps {
  /** `light` is used on dark surfaces such as the footer. */
  tone?: "default" | "light"
  className?: string
}

export function Logo({ tone = "default", className }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label="PixelMart home"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 grid-cols-2 gap-[3px] rounded-[11px] bg-brand p-[6px] shadow-[0_6px_16px_-8px_rgba(124,92,255,0.8)] transition-transform duration-300 group-hover:-rotate-3"
      >
        <span className="rounded-[3px] bg-ink" />
        <span className="rounded-[3px] bg-violet" />
        <span className="rounded-[3px] bg-ink" />
        <span className="rounded-[3px] bg-ink/35" />
      </span>
      <span
        className={cn(
          "font-display text-[1.35rem] font-bold leading-none tracking-[-0.045em]",
          tone === "light" ? "text-white" : "text-foreground"
        )}
      >
        PixelMart
        <span className="text-violet">.</span>
      </span>
    </Link>
  )
}
