"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Menu, ShoppingCart, X } from "lucide-react"

import { LogoutButton } from "@/components/auth/logout-button"
import { Logo } from "@/components/brand/logo"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { buttonVariants } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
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

const roleLabels = {
  buyer: "Buyer",
  seller: "Seller",
  admin: "Admin",
} as const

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

export function SiteHeader() {
  const pathname = usePathname()
  const { data: session } = authClient.useSession()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)

  const isActiveAccount =
    session?.user &&
    normalizeAccountStatus(session.user.accountStatus) === "active"
  const user = isActiveAccount
    ? {
        name: session.user.name,
        email: session.user.email,
        image: session.user.image ?? null,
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

  function closeAccountMenu() {
    setAccountMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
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
                <Popover open={accountMenuOpen} onOpenChange={setAccountMenuOpen}>
                  <PopoverTrigger
                    render={
                      <button
                        type="button"
                        aria-label={`Open account menu for ${user.name}`}
                        title="Account menu"
                        className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                      />
                    }
                  >
                    <Avatar className="size-10">
                      {user.image ? (
                        <AvatarImage src={user.image} alt="" />
                      ) : null}
                      <AvatarFallback className="bg-violet/15 text-xs font-bold text-violet">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="p-3">
                    <PopoverHeader className="flex-row items-center gap-3 border-b border-border/70 pb-3">
                      <span
                        aria-hidden="true"
                        className="grid size-9 shrink-0 place-items-center rounded-full bg-violet/15 text-xs font-bold text-violet"
                      >
                        {initials}
                      </span>
                      <div className="min-w-0 flex-1">
                        <PopoverTitle className="truncate text-sm font-semibold text-foreground">
                          {user.name}
                        </PopoverTitle>
                        <PopoverDescription className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </PopoverDescription>
                      </div>
                      <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        {roleLabels[user.role]}
                      </span>
                    </PopoverHeader>
                    <div className="grid gap-1">
                      <Link
                        href={dashboardHref}
                        onClick={closeAccountMenu}
                        aria-current={dashboardActive ? "page" : undefined}
                        className={cn(
                          buttonVariants({
                            variant: dashboardActive ? "secondary" : "ghost",
                            className:
                              "h-10 w-full justify-start rounded-xl px-3 font-semibold",
                          })
                        )}
                      >
                        <LayoutDashboard className="size-4" aria-hidden="true" />
                        Dashboard
                      </Link>
                      <LogoutButton
                        onClick={closeAccountMenu}
                        className="h-10 w-full justify-start rounded-xl px-3 font-semibold"
                      />
                    </div>
                  </PopoverContent>
                </Popover>

                {cartHref ? (
                  <Link
                    href={cartHref}
                    aria-label="Cart"
                    title="Cart"
                    aria-current={cartActive ? "page" : undefined}
                    className={cn(
                      buttonVariants({
                        variant: cartActive ? "secondary" : "ghost",
                        size: "icon",
                        className: "size-10 rounded-full",
                      })
                    )}
                  >
                    <ShoppingCart className="size-4" aria-hidden="true" />
                  </Link>
                ) : null}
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
                      className: "h-10 rounded-full px-5 text-sm font-semibold",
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
            className="grid size-10 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none lg:hidden"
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
          className="border-t border-border/70 bg-background px-5 pt-3 pb-6 sm:px-8 lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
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
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-violet/15 text-xs font-bold text-violet"
                  >
                    {initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-background px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    {roleLabels[user.role]}
                  </span>
                </div>
                {cartHref ? (
                  <Link
                    href={cartHref}
                    onClick={closeMenu}
                    aria-current={cartActive ? "page" : undefined}
                    className={cn(
                      buttonVariants({
                        variant: cartActive ? "secondary" : "outline",
                        className: "h-11 w-full rounded-full font-semibold",
                      })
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
                    aria-current={dashboardActive ? "page" : undefined}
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
                    onClick={closeMenu}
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
