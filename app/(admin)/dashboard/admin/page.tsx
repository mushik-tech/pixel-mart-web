import { RoleDashboardOverview } from "@/components/dashboard/role-dashboard-overview"
import { requireServerRole } from "@/lib/auth/server"

export default async function AdminDashboardPage() {
  const user = await requireServerRole("admin")

  return <RoleDashboardOverview user={user} role="admin" />
}
