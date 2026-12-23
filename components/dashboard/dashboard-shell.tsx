import Link from "next/link"
import type { ReactNode } from "react"

import { LogoutButton } from "@/components/auth/logout-button"
import { Logo } from "@/components/brand/logo"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { AuthUser, UserRole } from "@/types/auth"

const roleMeta: Record<UserRole, { label: string; short: string }> = {
  buyer: { label: "Buyer dashboard", short: "Buyer" },
  seller: { label: "Seller dashboard", short: "Seller" },
  admin: { label: "Admin dashboard", short: "Admin" },
}

interface DashboardShellProps {
  user: AuthUser
  role: UserRole
  children: ReactNode
}

/** Minimal role-aware shell for authenticated dashboard routes. */
export function DashboardShell({ user, role, children }: DashboardShellProps) {
  const meta = roleMeta[role]

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden rounded-full bg-secondary px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground sm:inline-flex">
              {meta.short}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/"
              className={cn(
                buttonVariants({
                  variant: "ghost",
                  className:
                    "hidden h-10 rounded-full px-4 text-sm font-semibold sm:inline-flex",
                })
              )}
            >
              Home
            </Link>
            <ThemeToggle />
            <LogoutButton variant="outline" className="px-3 sm:px-4" />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 lg:py-14">
        {children}
      </main>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>
            Signed in as{" "}
            <span className="font-semibold text-foreground">{user.email}</span>
          </p>
          <p>{meta.label}</p>
        </div>
      </footer>
    </div>
  )
}
