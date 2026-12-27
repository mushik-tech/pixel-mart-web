"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  RefreshCw,
  ShoppingBag,
  Trash2,
  TriangleAlert,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { ApiError, apiFetch } from "@/lib/api/client"
import { resolveAssetUrl } from "@/lib/assets"
import { loginPathForNext } from "@/lib/auth/roles"
import { formatBDT, getDiscountPercent } from "@/lib/format"
import { cn } from "@/lib/utils"
import type {
  CartAvailableItem,
  CartData,
  CartEnvelope,
  CartItem,
} from "@/types/cart"

function CartProductRow({
  item,
  removing,
  onRemove,
}: {
  item: CartAvailableItem
  removing: boolean
  onRemove: (item: CartItem) => void
}) {
  const thumbnailUrl =
    resolveAssetUrl(item.thumbnailUrl) ?? "/images/products/ui-dashboard.jpg"
  const discountPercent = getDiscountPercent(
    item.regularPrice,
    item.discountPrice
  )
  const productHref = `/explore/products/${item.productId}`

  return (
    <article className="flex gap-4 rounded-[1.4rem] border border-border/80 bg-card p-4 shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)]">
      <Link
        href={productHref}
        className="relative hidden h-24 w-32 shrink-0 overflow-hidden rounded-2xl bg-secondary outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:block"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumbnailUrl}
          alt={item.name}
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Sold by {item.seller.storeName}
            </p>
            <Link
              href={productHref}
              className="mt-1 block rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <h2 className="font-display text-lg font-semibold leading-snug tracking-[-0.025em] text-card-foreground">
                {item.name}
              </h2>
            </Link>
            <p className="mt-1 text-xs text-muted-foreground">
              {item.fileType} · Digital download · Qty {item.quantity}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item)}
            disabled={removing}
            aria-label={`Remove ${item.name} from cart`}
            className="grid size-9 shrink-0 place-items-center rounded-full border border-border/80 text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
          >
            {removing ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-display text-lg font-bold tracking-[-0.03em] text-card-foreground">
            {formatBDT(item.effectivePrice)}
          </span>
          {item.discountPrice !== null ? (
            <span className="text-xs text-muted-foreground line-through">
              {formatBDT(item.regularPrice)}
            </span>
          ) : null}
          {discountPercent > 0 ? (
            <span className="rounded-full bg-coral px-2 py-0.5 text-[0.62rem] font-bold text-ink">
              -{discountPercent}%
            </span>
          ) : null}
        </div>
      </div>
    </article>
  )
}

export function CartView() {
  const router = useRouter()
  const [cart, setCart] = useState<CartData | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [removingProductId, setRemovingProductId] = useState<string | null>(
    null
  )

  const loadCart = useCallback(async () => {
    try {
      const response = await apiFetch<CartEnvelope>("/api/cart")
      setCart(response.data.cart)
      setLoadError(null)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace(loginPathForNext("/cart"))
        return
      }

      setLoadError(
        error instanceof Error ? error.message : "Unable to load your cart."
      )
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    // Fetching the cart is the external synchronization this effect is for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadCart()
  }, [loadCart])

  function retryLoad() {
    setLoading(true)
    setLoadError(null)
    void loadCart()
  }

  async function removeItem(item: CartItem) {
    setRemovingProductId(item.productId)

    try {
      const response = await apiFetch<CartEnvelope>(
        `/api/cart/items/${item.productId}`,
        { method: "DELETE" }
      )
      setCart(response.data.cart)
      toast.add({
        type: "success",
        title: "Removed from cart",
        description: item.available
          ? `${item.name} was removed from your cart.`
          : "The unavailable item was removed from your cart.",
      })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace(loginPathForNext("/cart"))
        return
      }

      toast.add({
        type: "error",
        title: "Unable to remove item",
        description:
          error instanceof Error ? error.message : "Please try again.",
      })
    } finally {
      setRemovingProductId(null)
    }
  }

  const items = cart?.items ?? []

  return (
    <section className="px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-violet">
              Your cart
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
              Saved for checkout.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
              Review the digital products in your cart, then continue to
              checkout to see your order summary before payment.
            </p>
          </div>

          <Link
            href="/explore"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-10 rounded-full px-4 text-sm font-semibold"
            )}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Continue shopping
          </Link>
        </div>

        {loading ? (
          <div className="mt-10 flex items-center justify-center gap-2 rounded-[1.6rem] border border-border/80 bg-card p-12 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Loading your cart…
          </div>
        ) : loadError ? (
          <div className="mt-10 rounded-[1.6rem] border border-border/80 bg-card p-8 text-center">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.03em] text-card-foreground">
              Unable to load your cart
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {loadError}
            </p>
            <Button
              type="button"
              onClick={retryLoad}
              className="mt-5 h-10 rounded-full px-5 text-sm font-semibold"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Try again
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-10 rounded-[1.6rem] border border-dashed border-border/80 bg-card/60 p-10 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-border bg-secondary text-violet">
              <ShoppingBag className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-semibold tracking-[-0.03em] text-card-foreground">
              Your cart is empty
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Explore approved digital products and add something useful to
              your next project.
            </p>
            <Link
              href="/explore"
              className={cn(
                buttonVariants(),
                "mt-5 h-10 rounded-full px-5 text-sm font-semibold"
              )}
            >
              Explore products
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
            <div className="space-y-4">
              {items.map((item) =>
                item.available ? (
                  <CartProductRow
                    key={item.productId}
                    item={item}
                    removing={removingProductId === item.productId}
                    onRemove={(target) => void removeItem(target)}
                  />
                ) : (
                  <article
                    key={item.productId}
                    className="flex items-center justify-between gap-4 rounded-[1.4rem] border border-dashed border-border/80 bg-secondary/30 p-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-background text-amber-600 dark:text-amber-300">
                        <TriangleAlert className="size-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-display text-base font-semibold text-card-foreground">
                          Product unavailable
                        </h2>
                        <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                          This item is no longer available for purchase and
                          won&apos;t be included in checkout.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void removeItem(item)}
                      disabled={removingProductId === item.productId}
                      aria-label="Remove unavailable product from cart"
                      className="grid size-9 shrink-0 place-items-center rounded-full border border-border/80 text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
                    >
                      {removingProductId === item.productId ? (
                        <Loader2
                          className="size-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Trash2 className="size-4" aria-hidden="true" />
                      )}
                    </button>
                  </article>
                )
              )}
            </div>

            <aside className="h-fit rounded-[1.5rem] border border-border/80 bg-card p-5 shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)] lg:sticky lg:top-24">
              <h2 className="font-display text-lg font-semibold tracking-[-0.025em] text-card-foreground">
                Ready to check out?
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {cart?.availableItemCount === 1
                  ? "1 product is ready to continue to checkout."
                  : `${cart?.availableItemCount ?? 0} products are ready to continue to checkout.`}
              </p>

              {cart && cart.items.length > cart.availableItemCount ? (
                <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs leading-5 text-amber-800 dark:text-amber-200">
                  Unavailable items stay out of your order summary. Remove them
                  whenever you like.
                </p>
              ) : null}

              {cart && cart.availableItemCount > 0 ? (
                <Link
                  href="/checkout"
                  className={cn(
                    buttonVariants(),
                    "mt-5 h-11 w-full rounded-full text-sm font-semibold"
                  )}
                >
                  Proceed to Checkout
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              ) : (
                <Button
                  type="button"
                  disabled
                  className="mt-5 h-11 w-full rounded-full text-sm font-semibold"
                >
                  Proceed to Checkout
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              )}

              <p className="mt-3 text-center text-[0.7rem] leading-5 text-muted-foreground">
                You will see an order summary before payment. Payment is not
                connected yet.
              </p>
            </aside>
          </div>
        )}
      </div>
    </section>
  )
}
