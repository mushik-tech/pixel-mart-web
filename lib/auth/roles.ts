import type { AccountStatus, UserRole } from "@/types/auth"

export function normalizeRole(value: unknown): UserRole {
  return value === "seller" || value === "admin" ? value : "buyer"
}

export function normalizeAccountStatus(value: unknown): AccountStatus {
  return value === "blocked" || value === "deleted" ? value : "active"
}

/** Role-appropriate dashboard route required after login. */
export function dashboardPathForRole(role: UserRole): string {
  switch (role) {
    case "seller":
      return "/dashboard/seller"
    case "admin":
      return "/dashboard/admin"
    default:
      return "/dashboard/buyer"
  }
}

/**
 * Only allow internal, non-auth paths as a post-login destination. Rejects
 * protocol-relative URLs and auth pages to avoid open redirects and loops.
 */
export function safeNextPath(value: string | null | undefined): string | null {
  const path = value?.trim()

  if (!path || !path.startsWith("/") || path.startsWith("//")) {
    return null
  }

  if (path.startsWith("/\\")) {
    return null
  }

  if (
    path === "/login" ||
    path.startsWith("/login?") ||
    path === "/register" ||
    path.startsWith("/register?")
  ) {
    return null
  }

  return path
}

/** Builds a Login link that returns to a safe internal destination. */
export function loginPathForNext(nextPath?: string | null): string {
  const safePath = safeNextPath(nextPath)
  return safePath ? `/login?next=${encodeURIComponent(safePath)}` : "/login"
}
