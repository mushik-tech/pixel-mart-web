import type { Metadata } from "next"

import { CheckoutView } from "@/components/checkout/checkout-view"
import { requireServerBuyer } from "@/lib/auth/server"

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Review your PixelMart order summary before payment: Subtotal, Applicable Discount, and Final Amount.",
}

export const dynamic = "force-dynamic"

interface CheckoutPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function CheckoutPage({
  searchParams,
}: CheckoutPageProps) {
  const params = await searchParams
  const rawProductId = Array.isArray(params.productId)
    ? params.productId[0]
    : params.productId
  const productId = rawProductId?.trim() || undefined
  const nextPath = productId
    ? `/checkout?productId=${encodeURIComponent(productId)}`
    : "/checkout"

  await requireServerBuyer(nextPath)

  return <CheckoutView productId={productId} />
}
