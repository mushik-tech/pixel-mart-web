import type { Metadata } from "next"

import { PaymentResultView } from "@/components/payments/payment-result-view"
import { dashboardPathForRole } from "@/lib/auth/roles"
import { requireServerBuyer } from "@/lib/auth/server"

export const metadata: Metadata = {
  title: "Payment Failed",
  description: "Your PixelMart payment was not completed.",
}

export const dynamic = "force-dynamic"

interface PaymentFailedPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PaymentFailedPage({
  searchParams,
}: PaymentFailedPageProps) {
  const params = await searchParams
  const rawOrderNumber = Array.isArray(params.orderNumber)
    ? params.orderNumber[0]
    : params.orderNumber
  const orderNumber = rawOrderNumber?.trim() || null
  const nextPath = orderNumber
    ? `/payment/failed?orderNumber=${encodeURIComponent(orderNumber)}`
    : "/payment/failed"

  const user = await requireServerBuyer(nextPath)

  return (
    <PaymentResultView
      variant="failed"
      orderNumber={orderNumber}
      dashboardHref={dashboardPathForRole(user.role)}
    />
  )
}
