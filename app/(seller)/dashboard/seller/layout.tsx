import type { ReactNode } from "react"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { requireServerRole } from "@/lib/auth/server"

export const dynamic = "force-dynamic"

export default async function SellerDashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const user = await requireServerRole("seller")

  return (
    <DashboardShell user={user} role="seller">
      {children}
    </DashboardShell>
  )
}
