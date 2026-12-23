import type { ReactNode } from "react"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { requireServerRole } from "@/lib/auth/server"

export const dynamic = "force-dynamic"

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const user = await requireServerRole("admin")

  return (
    <DashboardShell user={user} role="admin">
      {children}
    </DashboardShell>
  )
}
