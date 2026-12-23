import { redirect } from "next/navigation"

import { dashboardPathForRole } from "@/lib/auth/roles"
import { getServerCurrentUser } from "@/lib/auth/server"

export const dynamic = "force-dynamic"

/**
 * Stable post-login / OAuth callback route. Sends each authenticated user to
 * the dashboard that matches their role. Guests are sent to Login.
 */
export default async function DashboardRedirectPage() {
  const user = await getServerCurrentUser()

  if (!user) {
    redirect("/login?next=/dashboard")
  }

  redirect(dashboardPathForRole(user.role))
}
