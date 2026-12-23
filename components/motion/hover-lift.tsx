"use client"

import { motion } from "motion/react"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

interface HoverLiftProps {
  children: ReactNode
  className?: string
  /** Vertical travel in pixels while hovered. */
  lift?: number
}

/**
 * Motion-driven hover lift for clickable cards. The inner content sets
 * `group` so icons and arrows can still react to hover with CSS accents.
 */
export function HoverLift({ children, className, lift = 4 }: HoverLiftProps) {
  return (
    <motion.div
      whileHover={{ y: -lift }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className={cn("h-full", className)}
    >
      {children}
    </motion.div>
  )
}
