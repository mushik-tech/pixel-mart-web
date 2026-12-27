"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Menu, ShoppingCart, X } from "lucide-react"

import { LogoutButton } from "@/components/auth/logout-button"
import { Logo } from "@/components/brand/logo"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { buttonVariants } from "@/components/ui/button"
import { authClient } from "@/lib/auth/client"
import {
  dashboardPathForRole,
  normalizeAccountStatus,
  normalizeRole,
} from "@/lib/auth/roles"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore Products" },
  { href: "/become-a-seller", label: "Become a Seller" },
] as const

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

/**
 * Public header with role-aware navigation: guests see Log in / Register,
 * authenticated users see their Dashboard link and Log out.
 */
export function SiteHeader() {
  const pathname = usePathname()
  const { data: session } = authClient.useSession()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isActiveAccount =
    session?.user &&
    normalizeAccountStatus(session.user.accountStatus) === "active"
  const user = isActiveAccount
    ? {
        name: session.user.name,
        email: session.user.email,
        role: normalizeRole(session.user.role),
      }
    : null

  const dashboardHref = user ? dashboardPathForRole(user.role) : null
  const dashboardActive = pathname.startsWith("/dashboard")
  const cartHref =
    user && (user.role === "buyer" || user.role === "seller") ? "/cart" : null
  const cartActive =
    pathname === "/cart" ||
    pathname.startsWith("/cart/") ||
    pathname === "/checkout" ||
    pathname.startsWith("/checkout/")
  const initials = user ? getInitials(user.name) : ""

  function isActive(href: string) {
    if (href === "/") {
      return pathname === "/"
    }

    return pathname.startsWith(href)
  }

  function closeMenu() {
    setMobileMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const active = isActive(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="hidden items-center gap-1.5 lg:flex">
            {user && dashboardHref ? (
              <>
                <div className="mr-1 flex items-center gap-2 pl-1">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-violet/15 text-xs font-bold text-violet">
                    {initials}
                  </span>
                  <span className="max-w-[9rem] truncate text-sm font-medium text-foreground">
                    {user.name}
                  </span>
                </div>
                {cartHref ? (
                  <Link
                    href={cartHref}
                    aria-label="Cart"
                    title="Cart"
                    aria-current={cartActive ? "page" : undefined}
                    className={cn(
                      buttonVariants({
                        variant: cartActive ? "secondary" : "ghost",
                        className: "h-10 rounded-full px-3 text-sm font-semibold",
                      })
                    )}
                  >
                    <ShoppingCart className="size-4" aria-hidden="true" />
                  </Link>
                ) : null}
                <Link
                  href={dashboardHref}
                  aria-current={dashboardActive ? "page" : undefined}
                  className={cn(
                    buttonVariants({
                      variant: dashboardActive ? "secondary" : "ghost",
                      className:
                        "h-10 rounded-full px-4 text-sm font-semibold",
                    })
                  )}
                >
                  <LayoutDashboard className="size-4" aria-hidden="true" />
                  Dashboard
                </Link>
                <LogoutButton />
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({
                      variant: "ghost",
                      className: "h-10 rounded-full px-4 text-sm font-semibold",
                    })
                  )}
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className={cn(
                    buttonVariants({
                      className:
                        "h-10 rounded-full px-5 text-sm font-semibold",
                    })
                  )}
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <ThemeToggle />

          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="grid size-10 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen ? (
        <div
          id="mobile-navigation"
          className="border-t border-border/70 bg-background px-5 pb-6 pt-3 sm:px-8 lg:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isActive(item.href)

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-2xl px-4 py-3 text-base font-medium transition-colors",
                    active
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="mt-4 border-t border-border/70 pt-4">
            {user && dashboardHref ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-2xl bg-secondary/60 px-4 py-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-violet/15 text-xs font-bold text-violet">
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
                {cartHref ? (
                  <Link
                    href={cartHref}
                    onClick={closeMenu}
                    aria-current={cartActive ? "page" : undefined}
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "mb-3 h-11 w-full rounded-full font-semibold"
                    )}
                  >
                    <ShoppingCart className="size-4" aria-hidden="true" />
                    Cart
                  </Link>
                ) : null}
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href={dashboardHref}
                    onClick={closeMenu}
                    className={cn(
                      buttonVariants({
                        className: "h-11 rounded-full font-semibold",
                      })
                    )}
                  >
                    <LayoutDashboard className="size-4" aria-hidden="true" />
                    Dashboard
                  </Link>
                  <LogoutButton
                    variant="outline"
                    className="h-11 w-full rounded-full font-semibold"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className={cn(
                    buttonVariants({
                      variant: "outline",
                      className: "h-11 rounded-full font-semibold",
                    })
                  )}
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={closeMenu}
                  className={cn(
                    buttonVariants({
                      className: "h-11 rounded-full font-semibold",
                    })
                  )}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  )
}
