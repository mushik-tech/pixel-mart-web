import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AuthShell } from "@/components/auth/auth-shell"
import { RegisterForm } from "@/components/auth/register-form"
import { dashboardPathForRole } from "@/lib/auth/roles"
import { getServerCurrentUser } from "@/lib/auth/server"

export const metadata: Metadata = {
  title: "Register",
  description:
    "Create a free PixelMart buyer account to purchase and manage digital products.",
}

export const dynamic = "force-dynamic"

export default async function RegisterPage() {
  const user = await getServerCurrentUser()

  if (user) {
    redirect(dashboardPathForRole(user.role))
  }

  return (
    <AuthShell variant="register">
      <RegisterForm />
    </AuthShell>
  )
}
