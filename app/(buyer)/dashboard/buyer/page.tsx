import { RoleDashboardOverview } from "@/components/dashboard/role-dashboard-overview"
import { requireServerRole } from "@/lib/auth/server"

export default async function BuyerDashboardPage() {
  const user = await requireServerRole("buyer")

  return <RoleDashboardOverview user={user} role="buyer" />
}
