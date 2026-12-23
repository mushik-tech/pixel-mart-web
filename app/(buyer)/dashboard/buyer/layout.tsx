import type { ReactNode } from "react"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { requireServerRole } from "@/lib/auth/server"

export const dynamic = "force-dynamic"

export default async function BuyerDashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const user = await requireServerRole("buyer")

  return (
    <DashboardShell user={user} role="buyer">
      {children}
    </DashboardShell>
  )
}
