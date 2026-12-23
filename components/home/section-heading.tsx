import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

interface SectionHeadingProps {
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  /** `dark` is for headings placed on dark/ink backgrounds. */
  tone?: "default" | "dark"
  align?: "left" | "center"
  action?: ReactNode
  className?: string
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  tone = "default",
  align = "left",
  action,
  className,
}: SectionHeadingProps) {
  const isDark = tone === "dark"
  const isCentered = align === "center"

  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        !isCentered && "md:flex-row md:items-end md:justify-between",
        className
      )}
    >
      <div className={cn("max-w-2xl", isCentered && "mx-auto text-center")}>
        <div
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.18em]",
            isDark
              ? "border-white/15 bg-white/5 text-white/65"
              : "border-border bg-card text-muted-foreground"
          )}
        >
          <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
          {eyebrow}
        </div>

        <h2
          className={cn(
            "mt-5 font-display text-3xl font-semibold leading-[1.04] tracking-[-0.04em] text-balance sm:text-4xl lg:text-[2.75rem]",
            isDark ? "text-white" : "text-foreground"
          )}
        >
          {title}
        </h2>

        {description ? (
          <p
            className={cn(
              "mt-4 max-w-xl text-[0.98rem] leading-7",
              isDark ? "text-white/60" : "text-muted-foreground",
              isCentered && "mx-auto"
            )}
          >
            {description}
          </p>
        ) : null}
      </div>

      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
