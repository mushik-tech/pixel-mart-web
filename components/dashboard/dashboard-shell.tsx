"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  CreditCard,
  LayoutDashboard,
  Menu,
  Package,
  Plus,
  Receipt,
  ShoppingBag,
  Star,
  Store,
  User,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react"

import { LogoutButton } from "@/components/auth/logout-button"
import { Logo } from "@/components/brand/logo"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { AuthUser, UserRole } from "@/types/auth"

interface NavItem {
  href: string
  label: string
  icon: LucideIcon
}

const roleNav: Record<
  UserRole,
  { label: string; items: NavItem[] }
> = {
  buyer: {
    label: "Buyer",
    items: [
      { href: "/dashboard/buyer", label: "Overview", icon: LayoutDashboard },
      {
        href: "/dashboard/buyer/purchases",
        label: "My Purchases",
        icon: ShoppingBag,
      },
      { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: Star },
      { href: "/dashboard/buyer/profile", label: "Profile", icon: User },
    ],
  },
  seller: {
    label: "Seller",
    items: [
      { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/seller/products", label: "My Products", icon: Package },
      { href: "/dashboard/seller/products/add", label: "Add Product", icon: Plus },
      { href: "/dashboard/seller/sales", label: "Sales", icon: Receipt },
      { href: "/dashboard/seller/earnings", label: "Earnings", icon: Wallet },
      { href: "/dashboard/seller/reviews", label: "Reviews", icon: Star },
      { href: "/dashboard/seller/profile", label: "Profile", icon: User },
    ],
  },
  admin: {
    label: "Admin",
    items: [
      { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/admin/users", label: "Users", icon: Users },
      {
        href: "/dashboard/admin/sellers",
        label: "Seller applications",
        icon: Store,
      },
      { href: "/dashboard/admin/products", label: "Products", icon: Package },
      { href: "/dashboard/admin/orders", label: "Orders", icon: Receipt },
      {
        href: "/dashboard/admin/payments",
        label: "Payments",
        icon: CreditCard,
      },
      { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
    ],
  },
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) {
    return "P"
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

interface DashboardShellProps {
  user: AuthUser
  role: UserRole
  children: ReactNode
}

/** Role-aware dashboard frame: top bar, responsive sidebar, and content. */
export function DashboardShell({ user, role, children }: DashboardShellProps) {
  const pathname = usePathname()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const nav = roleNav[role]
  const initials = getInitials(user.name)

  const profileBlock = (
    <div className="flex items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-violet/15 text-sm font-bold text-violet">
        {initials}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">
          {user.name}
        </p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
      <span className="ml-auto rounded-full bg-secondary px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {nav.label}
      </span>
    </div>
  )

  const navLinks = (
    <nav aria-label={`${nav.label} dashboard`} className="space-y-1">
      {nav.items.map((item) => {
        const active = pathname === item.href
        const Icon = item.icon

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileNavOpen(false)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-violet/12 text-foreground"
                : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
            )}
          >
            <Icon
              className={cn(
                "size-4 shrink-0",
                active ? "text-violet" : "text-muted-foreground"
              )}
              aria-hidden="true"
            />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
        <div className="flex h-[72px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={
                mobileNavOpen ? "Close dashboard menu" : "Open dashboard menu"
              }
              aria-expanded={mobileNavOpen}
              aria-controls="dashboard-mobile-nav"
              onClick={() => setMobileNavOpen((open) => !open)}
              className="grid size-10 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:hidden"
            >
              {mobileNavOpen ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </button>

            <Logo />

            <span className="hidden rounded-full bg-secondary px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground sm:inline-flex">
              {nav.label}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/"
              className={cn(
                buttonVariants({
                  variant: "ghost",
                  className:
                    "hidden h-10 rounded-full px-4 text-sm font-semibold md:inline-flex",
                })
              )}
            >
              Back to store
            </Link>
            <ThemeToggle />
            <div className="hidden sm:block">
              <LogoutButton variant="outline" />
            </div>
          </div>
        </div>

        {mobileNavOpen ? (
          <div
            id="dashboard-mobile-nav"
            className="border-t border-border/70 bg-background px-4 pb-5 pt-4 sm:px-6 lg:hidden"
          >
            {profileBlock}
            <div className="mt-4">{navLinks}</div>
            <div className="mt-4 border-t border-border/70 pt-4 sm:hidden">
              <LogoutButton
                variant="outline"
                className="h-11 w-full rounded-full font-semibold"
              />
            </div>
          </div>
        ) : null}
      </header>

      <div className="flex flex-1">
        <aside className="hidden w-64 shrink-0 border-r border-border/70 bg-card/40 lg:flex lg:flex-col">
          <div className="border-b border-border/70 p-4">{profileBlock}</div>
          <div className="flex-1 p-3">{navLinks}</div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  )
}
