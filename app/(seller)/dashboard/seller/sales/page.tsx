import type { Metadata } from "next"

import { SellerSalesTable } from "@/components/dashboard/seller-sales-table"

export const metadata: Metadata = {
  title: "Sales",
  description:
    "View sales of your products from successfully paid orders, including gross sale, commission, and net earnings.",
}

export default function SellerSalesPage() {
  return <SellerSalesTable />
}
