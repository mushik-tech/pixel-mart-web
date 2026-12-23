import type { ReactNode } from "react"

import { AuthProvider } from "@/components/auth/auth-provider"
import { MotionProvider } from "@/components/motion/motion-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toast"

interface ProvidersProps {
  children: ReactNode
}

/**
 * Central place for application-wide client providers.
 * `next-themes` handles light/dark state, `AuthProvider` owns the Better Auth
 * session, and `Toaster` owns toast feedback for auth and future operations.
 */
export function Providers({ children }: ProvidersProps) {
  return (
    <ThemeProvider>
      <MotionProvider>
        <Toaster>
          <AuthProvider>{children}</AuthProvider>
        </Toaster>
      </MotionProvider>
    </ThemeProvider>
  )
}
