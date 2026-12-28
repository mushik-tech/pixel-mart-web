import type { Metadata } from "next"

import { SellerEarningsView } from "@/components/dashboard/seller-earnings"

export const metadata: Metadata = {
  title: "Earnings",
  description:
    "Review gross sales, platform commission, estimated net earnings, and earnings history from verified paid orders.",
}

export default function SellerEarningsPage() {
  return <SellerEarningsView />
}
