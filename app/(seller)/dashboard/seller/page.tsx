import { RoleDashboardOverview } from "@/components/dashboard/role-dashboard-overview"
import { requireServerRole } from "@/lib/auth/server"

export default async function SellerDashboardPage() {
  const user = await requireServerRole("seller")

  return <RoleDashboardOverview user={user} role="seller" />
}
