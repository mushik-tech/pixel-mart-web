import type { Metadata } from "next"

import { BuyerPurchasesTable } from "@/components/dashboard/buyer-purchases-table"

export const metadata: Metadata = {
  title: "My Purchases",
  description:
    "View your PixelMart orders, purchased products, payment status, and transaction details.",
}

export default function BuyerPurchasesPage() {
  return <BuyerPurchasesTable />
}
