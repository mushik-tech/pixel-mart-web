import Link from "next/link"
import { ArrowRight, CircleUserRound, Mail, ShieldCheck } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { AuthUser, UserRole } from "@/types/auth"

const roleCopy: Record<
  UserRole,
  { title: string; description: string; nextHref: string; nextLabel: string }
> = {
  buyer: {
    title: "Buyer dashboard",
    description:
      "Track your purchases, downloads, and reviews from one place. Checkout and purchase-library modules will be connected here next.",
    nextHref: "/explore",
    nextLabel: "Explore products",
  },
  seller: {
    title: "Seller dashboard",
    description:
      "Manage your storefront, products, and earnings. Seller tools will appear here as those modules are connected.",
    nextHref: "/become-a-seller",
    nextLabel: "Seller overview",
  },
  admin: {
    title: "Admin dashboard",
    description:
      "Review sellers, products, orders, and platform health. Admin tools will appear here as those modules are connected.",
    nextHref: "/",
    nextLabel: "Back to storefront",
  },
}

interface RoleDashboardOverviewProps {
  user: AuthUser
  role: UserRole
}

/** Authenticated landing content for each dashboard role. */
export function RoleDashboardOverview({
  user,
  role,
}: RoleDashboardOverviewProps) {
  const copy = roleCopy[role]

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-violet">
          {copy.title}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground text-balance sm:text-4xl">
          Welcome, {user.name}.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          {copy.description}
        </p>
      </div>

      <dl className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-[1.35rem] border border-border/80 bg-card p-5">
          <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <CircleUserRound className="size-4 text-violet" aria-hidden="true" />
            Name
          </dt>
          <dd className="mt-3 truncate font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
            {user.name}
          </dd>
        </div>
        <div className="rounded-[1.35rem] border border-border/80 bg-card p-5">
          <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <Mail className="size-4 text-violet" aria-hidden="true" />
            Email
          </dt>
          <dd className="mt-3 truncate font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
            {user.email}
          </dd>
        </div>
        <div className="rounded-[1.35rem] border border-border/80 bg-card p-5">
          <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <ShieldCheck className="size-4 text-violet" aria-hidden="true" />
            Role
          </dt>
          <dd className="mt-3 font-display text-lg font-semibold capitalize tracking-[-0.02em] text-foreground">
            {user.role}
          </dd>
        </div>
      </dl>

      <div className="flex flex-col gap-4 rounded-[1.5rem] border border-border/80 bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0">
          <p className="font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
            Your session is active
          </p>
          <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
            Your PixelMart session persists across page reloads and is cleared
            when you log out or when it expires.
          </p>
        </div>
        <Link
          href={copy.nextHref}
          className={cn(
            buttonVariants({
              className: "h-11 shrink-0 rounded-full px-5 text-sm font-semibold",
            })
          )}
        >
          {copy.nextLabel}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
