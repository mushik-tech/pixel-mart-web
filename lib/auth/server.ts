import { cache } from "react"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { env } from "@/config/env"
import { dashboardPathForRole, loginPathForNext } from "@/lib/auth/roles"
import type { ApiSuccessResponse } from "@/types/api"
import type { AuthUser, UserRole } from "@/types/auth"

/**
 * Reads the Better Auth session from the Next.js request cookies and asks the
 * Express API to verify it (including account status). Returns null when the
 * visitor is a guest, the session expired, or the API is unreachable.
 */
export const getServerCurrentUser = cache(
  async (): Promise<AuthUser | null> => {
    const cookieHeader = (await cookies()).toString()

    if (!cookieHeader) {
      return null
    }

    try {
      const response = await fetch(`${env.apiBaseUrl}/api/auth/me`, {
        headers: {
          accept: "application/json",
          cookie: cookieHeader,
        },
        cache: "no-store",
      })

      if (!response.ok) {
        return null
      }

      const body = (await response.json()) as ApiSuccessResponse<{
        user: AuthUser
      }>

      return body.data.user
    } catch {
      return null
    }
  }
)

/** Protects a dashboard page and keeps each role on its own dashboard. */
export async function requireServerRole(role: UserRole): Promise<AuthUser> {
  const user = await getServerCurrentUser()

  if (!user) {
    redirect("/login")
  }

  if (user.role !== role) {
    redirect(dashboardPathForRole(user.role))
  }

  return user
}

/**
 * Protects buyer-capable pages (approved Sellers retain buyer capabilities).
 * Guests are sent to Login with a safe return path; Admins go to their
 * dashboard because Admin buying is not part of the approved scope.
 */
export async function requireServerBuyer(nextPath: string): Promise<AuthUser> {
  const user = await getServerCurrentUser()

  if (!user) {
    redirect(loginPathForNext(nextPath))
  }

  if (user.role !== "buyer" && user.role !== "seller") {
    redirect(dashboardPathForRole(user.role))
  }

  return user
}
