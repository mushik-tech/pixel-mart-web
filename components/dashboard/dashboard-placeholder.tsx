interface DashboardPlaceholderProps {
  eyebrow?: string
  title: string
  description: string
}

/** Simple empty-state section for dashboard routes awaiting their modules. */
export function DashboardPlaceholder({
  eyebrow = "Dashboard",
  title,
  description,
}: DashboardPlaceholderProps) {
  return (
    <section>
      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-violet">
        {eyebrow}
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground text-balance sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        {description}
      </p>
    </section>
  )
}
