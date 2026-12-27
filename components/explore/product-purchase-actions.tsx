"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Check, Loader2, ShoppingCart, Zap } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { ApiError, apiFetch } from "@/lib/api/client"
import { loginPathForNext } from "@/lib/auth/roles"
import type { UserRole } from "@/types/auth"
import type { CartEnvelope } from "@/types/cart"

interface ProductPurchaseActionsProps {
  productId: string
  productName: string
  viewerRole: UserRole | null
}

/**
 * Purchase controls on the public product details page. Guests keep viewing
 * product details, while Buy Now / Add to Cart send them through Login first.
 */
export function ProductPurchaseActions({
  productId,
  productName,
  viewerRole,
}: ProductPurchaseActionsProps) {
  const router = useRouter()
  const [inCart, setInCart] = useState(false)
  const [adding, setAdding] = useState(false)

  const isGuest = viewerRole === null
  const canPurchase = viewerRole === "buyer" || viewerRole === "seller"
  const productPath = `/explore/products/${productId}`
  const buyNowPath = `/checkout?productId=${encodeURIComponent(productId)}`

  useEffect(() => {
    if (!canPurchase) {
      return
    }

    let active = true

    void apiFetch<CartEnvelope>("/api/cart")
      .then((response) => {
        if (!active) {
          return
        }

        setInCart(
          response.data.cart.items.some(
            (item) => item.productId === productId && item.available
          )
        )
      })
      .catch(() => undefined)

    return () => {
      active = false
    }
  }, [canPurchase, productId])

  function handleBuyNow() {
    if (isGuest) {
      router.push(loginPathForNext(buyNowPath))
      return
    }

    if (!canPurchase) {
      return
    }

    router.push(buyNowPath)
  }

  async function handleAddToCart() {
    if (isGuest) {
      router.push(loginPathForNext(productPath))
      return
    }

    if (!canPurchase || adding) {
      return
    }

    setAdding(true)

    try {
      await apiFetch<CartEnvelope>("/api/cart/items", {
        method: "POST",
        body: { productId },
      })
      setInCart(true)
      toast.add({
        type: "success",
        title: "Added to cart",
        description: `${productName} is ready in your cart.`,
      })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.push(loginPathForNext(productPath))
        return
      }

      toast.add({
        type: "error",
        title: "Unable to add to cart",
        description:
          error instanceof Error ? error.message : "Please try again.",
      })
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="mt-4">
      <div className="grid gap-2.5 sm:grid-cols-2">
        <Button
          type="button"
          onClick={handleBuyNow}
          disabled={viewerRole === "admin"}
          className="h-11 rounded-full text-sm font-semibold"
        >
          <Zap className="size-4" aria-hidden="true" />
          Buy Now
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={handleAddToCart}
          disabled={adding || inCart || viewerRole === "admin"}
          className="h-11 rounded-full text-sm font-semibold"
        >
          {adding ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : inCart ? (
            <Check className="size-4" aria-hidden="true" />
          ) : (
            <ShoppingCart className="size-4" aria-hidden="true" />
          )}
          {adding ? "Adding…" : inCart ? "In cart" : "Add to Cart"}
        </Button>
      </div>

      {isGuest ? (
        <p className="mt-2.5 text-center text-xs leading-5 text-muted-foreground">
          Guests can view product details. Log in to buy or add this product to
          your cart.
        </p>
      ) : null}

      {viewerRole === "admin" ? (
        <p className="mt-2.5 text-center text-xs leading-5 text-muted-foreground">
          Admin accounts cannot purchase products. Use a buyer or seller account
          to check out.
        </p>
      ) : null}

      {canPurchase && inCart ? (
        <div className="mt-2.5 flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-background px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-300">
            <Check className="size-3.5" aria-hidden="true" />
            Already in your cart
          </span>
          <Link
            href="/cart"
            className="inline-flex items-center gap-1 font-semibold text-foreground underline decoration-violet/60 underline-offset-4 transition-colors hover:text-violet"
          >
            View cart
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : null}
    </div>
  )
}
