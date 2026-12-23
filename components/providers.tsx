import type { ReactNode } from "react"

import { MotionProvider } from "@/components/motion/motion-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toast"

interface ProvidersProps {
  children: ReactNode
}

/**
 * Central place for application-wide client providers.
 * `next-themes` handles light/dark state and `Toaster` owns toast feedback
 * for auth forms and future operations.
 */
export function Providers({ children }: ProvidersProps) {
  return (
    <ThemeProvider>
      <MotionProvider>
        <Toaster>{children}</Toaster>
      </MotionProvider>
    </ThemeProvider>
  )
}
