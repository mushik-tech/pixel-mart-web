import type { Metadata } from "next"

import { PaymentResultView } from "@/components/payments/payment-result-view"
import { dashboardPathForRole } from "@/lib/auth/roles"
import { requireServerBuyer } from "@/lib/auth/server"

export const metadata: Metadata = {
  title: "Payment Cancelled",
  description: "Your PixelMart payment was cancelled before completion.",
}

export const dynamic = "force-dynamic"

interface PaymentCancelledPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PaymentCancelledPage({
  searchParams,
}: PaymentCancelledPageProps) {
  const params = await searchParams
  const rawOrderNumber = Array.isArray(params.orderNumber)
    ? params.orderNumber[0]
    : params.orderNumber
  const orderNumber = rawOrderNumber?.trim() || null
  const nextPath = orderNumber
    ? `/payment/cancelled?orderNumber=${encodeURIComponent(orderNumber)}`
    : "/payment/cancelled"

  const user = await requireServerBuyer(nextPath)

  return (
    <PaymentResultView
      variant="cancelled"
      orderNumber={orderNumber}
      dashboardHref={dashboardPathForRole(user.role)}
    />
  )
}
