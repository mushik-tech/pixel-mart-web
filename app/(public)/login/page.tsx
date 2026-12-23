import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AuthShell } from "@/components/auth/auth-shell"
import { LoginForm } from "@/components/auth/login-form"
import { dashboardPathForRole, safeNextPath } from "@/lib/auth/roles"
import { getServerCurrentUser } from "@/lib/auth/server"

export const metadata: Metadata = {
  title: "Log in",
  description:
    "Log in to your PixelMart buyer account to access purchases, reviews, and product updates.",
}

export const dynamic = "force-dynamic"

interface LoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next
  const nextPath = safeNextPath(rawNext)

  const user = await getServerCurrentUser()

  if (user) {
    redirect(nextPath ?? dashboardPathForRole(user.role))
  }

  return (
    <AuthShell variant="login">
      <LoginForm nextPath={nextPath} />
    </AuthShell>
  )
}
