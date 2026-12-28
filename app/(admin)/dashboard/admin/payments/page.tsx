import type { Metadata } from "next"

import { AdminPaymentsTable } from "@/components/dashboard/admin-payments-table"

export const metadata: Metadata = {
  title: "Payment management",
  description:
    "Review payment records, search by Transaction ID, filter by payment status, and inspect sanitized gateway validation details.",
}

export default function AdminPaymentsPage() {
  return <AdminPaymentsTable />
}
