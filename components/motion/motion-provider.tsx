"use client"

import { MotionConfig } from "motion/react"
import type { ReactNode } from "react"

/**
 * Applies the visitor's reduced-motion preference to every Motion animation,
 * disabling transform/layout motion while keeping content changes intact.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
