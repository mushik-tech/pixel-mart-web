import type { Metadata } from "next"

import { AdminOrdersTable } from "@/components/dashboard/admin-orders-table"

export const metadata: Metadata = {
  title: "Order management",
  description:
    "Review all orders, search by Order ID or Buyer email, filter by status, and inspect order details and activity.",
}

export default function AdminOrdersPage() {
  return <AdminOrdersTable />
}
