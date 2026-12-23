import Link from "next/link"

import { SiteHeader } from "@/components/layout/site-header"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { AuthUser, UserRole } from "@/types/auth"

const roleCopy: Record<
  UserRole,
  { title: string; nextHref: string; nextLabel: string }
> = {
  buyer: {
    title: "Buyer dashboard",
    nextHref: "/explore",
    nextLabel: "Explore products",
  },
  seller: {
    title: "Seller dashboard",
    nextHref: "/become-a-seller",
    nextLabel: "Seller overview",
  },
  admin: {
    title: "Admin dashboard",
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
    <div className="flex min-h-svh flex-col bg-background">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 lg:py-14">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-violet">
          {copy.title}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground text-balance sm:text-4xl">
          Welcome, {user.name}.
        </h1>

        <dl className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-[1.35rem] border border-border/80 bg-card p-5">
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Name
            </dt>
            <dd className="mt-2 truncate font-display text-lg font-semibold text-foreground">
              {user.name}
            </dd>
          </div>
          <div className="rounded-[1.35rem] border border-border/80 bg-card p-5">
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Email
            </dt>
            <dd className="mt-2 truncate font-display text-lg font-semibold text-foreground">
              {user.email}
            </dd>
          </div>
          <div className="rounded-[1.35rem] border border-border/80 bg-card p-5">
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Role
            </dt>
            <dd className="mt-2 font-display text-lg font-semibold capitalize text-foreground">
              {user.role}
            </dd>
          </div>
        </dl>

        <Link
          href={copy.nextHref}
          className={cn(
            buttonVariants({
              className: "mt-8 h-11 rounded-full px-5 text-sm font-semibold",
            })
          )}
        >
          {copy.nextLabel}
        </Link>
      </main>
    </div>
  )
}
