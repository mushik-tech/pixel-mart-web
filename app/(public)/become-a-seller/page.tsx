import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { SellerOnboarding } from "@/components/seller/seller-onboarding"
import { getServerCurrentUser } from "@/lib/auth/server"

export const metadata: Metadata = {
  title: "Become a Seller",
  description:
    "Apply to open a PixelMart storefront and track your seller application status.",
}

export const dynamic = "force-dynamic"

/**
 * Private seller onboarding page. Guests are sent to login and returned here
 * after signing in; Admins are sent to their dashboard. Buyers apply and track
 * status, while approved Sellers can view their persisted Approved decision.
 */
export default async function BecomeASellerPage() {
  const user = await getServerCurrentUser()

  if (!user) {
    redirect("/login?next=/become-a-seller")
  }

  if (user.role === "admin") {
    redirect("/dashboard/admin")
  }

  return <SellerOnboarding user={user} />
}
