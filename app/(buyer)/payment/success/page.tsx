import type { Metadata } from "next"

import { PaymentResultView } from "@/components/payments/payment-result-view"
import { dashboardPathForRole } from "@/lib/auth/roles"
import { requireServerBuyer } from "@/lib/auth/server"

export const metadata: Metadata = {
  title: "Payment Successful",
  description:
    "Your PixelMart payment was verified on the server with SSLCOMMERZ.",
}

export const dynamic = "force-dynamic"

interface PaymentSuccessPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PaymentSuccessPage({
  searchParams,
}: PaymentSuccessPageProps) {
  const params = await searchParams
  const rawOrderNumber = Array.isArray(params.orderNumber)
    ? params.orderNumber[0]
    : params.orderNumber
  const orderNumber = rawOrderNumber?.trim() || null
  const nextPath = orderNumber
    ? `/payment/success?orderNumber=${encodeURIComponent(orderNumber)}`
    : "/payment/success"

  const user = await requireServerBuyer(nextPath)

  return (
    <PaymentResultView
      variant="success"
      orderNumber={orderNumber}
      dashboardHref={dashboardPathForRole(user.role)}
    />
  )
}
