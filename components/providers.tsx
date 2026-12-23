import type { ReactNode } from "react"

import { MotionProvider } from "@/components/motion/motion-provider"
import { ThemeProvider } from "@/components/theme-provider"

interface ProvidersProps {
  children: ReactNode
}

/**
 * Central place for application-wide client providers.
 * Only `next-themes` is configured for now; future providers (for example
 * toast or auth providers) belong here.
 */
export function Providers({ children }: ProvidersProps) {
  return (
    <ThemeProvider>
      <MotionProvider>{children}</MotionProvider>
    </ThemeProvider>
  )
}
