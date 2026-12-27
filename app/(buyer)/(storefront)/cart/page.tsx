import type { Metadata } from "next"

import { CartView } from "@/components/cart/cart-view"
import { requireServerBuyer } from "@/lib/auth/server"

export const metadata: Metadata = {
  title: "Cart",
  description:
    "Review the approved digital products saved in your PixelMart cart before checkout.",
}

export const dynamic = "force-dynamic"

export default async function CartPage() {
  await requireServerBuyer("/cart")

  return <CartView />
}
