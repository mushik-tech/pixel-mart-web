import type { ComponentProps } from "react"

import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/**
 * Shared auth card surface. Kept compact on purpose: tight padding, no tall
 * illustration banners inside the card, and natural content height.
 */
export function AuthCard({ className, ...props }: ComponentProps<typeof Card>) {
  return (
    <Card
      className={cn(
        "gap-0 overflow-hidden rounded-[1.75rem] border border-border/80 bg-card py-0 text-card-foreground shadow-[0_30px_70px_-48px_rgba(14,14,17,0.5)] ring-0 dark:border-border dark:shadow-[0_30px_70px_-44px_rgba(0,0,0,0.8)]",
        className
      )}
      {...props}
    />
  )
}
