"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  Loader2,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  TriangleAlert,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { ApiError, apiFetch } from "@/lib/api/client"
import { resolveAssetUrl } from "@/lib/assets"
import { loginPathForNext } from "@/lib/auth/roles"
import { formatBDT, getDiscountPercent } from "@/lib/format"
import { cn } from "@/lib/utils"
import type {
  CheckoutSummaryEnvelope,
  OrderSummary,
} from "@/types/checkout"
import type { InitiatePaymentEnvelope } from "@/types/payments"

interface CheckoutViewProps {
  /** When set, shows a direct Buy Now summary for this product only. */
  productId?: string
}

export function CheckoutView({ productId }: CheckoutViewProps) {
  const router = useRouter()
  const [summary, setSummary] = useState<OrderSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [paying, setPaying] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)

  const nextPath = productId
    ? `/checkout?productId=${encodeURIComponent(productId)}`
    : "/checkout"
  const backHref = productId ? `/explore/products/${productId}` : "/cart"
  const backLabel = productId ? "Back to product" : "Back to cart"

  const loadSummary = useCallback(async () => {
    const query = productId
      ? `?productId=${encodeURIComponent(productId)}`
      : ""

    try {
      const response = await apiFetch<CheckoutSummaryEnvelope>(
        `/api/checkout/summary${query}`
      )
      setSummary(response.data.summary)
      setLoadError(null)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace(loginPathForNext(nextPath))
        return
      }

      setLoadError(
        error instanceof Error
          ? error.message
          : "Unable to load your order summary."
      )
    } finally {
      setLoading(false)
    }
  }, [nextPath, productId, router])

  useEffect(() => {
    // Fetching the pre-payment summary is the external synchronization here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSummary()
  }, [loadSummary])

  function retryLoad() {
    setLoading(true)
    setLoadError(null)
    void loadSummary()
  }

  async function handleProceedToPayment() {
    if (!summary || summary.items.length === 0 || paying) {
      return
    }

    setPaying(true)
    setPaymentError(null)

    try {
      const response = await apiFetch<InitiatePaymentEnvelope>(
        "/api/payments/initiate",
        {
          method: "POST",
          body: productId ? { productId } : {},
        }
      )
      window.location.assign(response.data.paymentUrl)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace(loginPathForNext(nextPath))
        return
      }

      setPaymentError(
        error instanceof Error
          ? error.message
          : "Unable to start payment. Please try again."
      )
      setPaying(false)
    }
  }

  return (
    <section className="px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-16">
      <div className="mx-auto max-w-6xl">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {backLabel}
        </Link>

        <div className="mt-5">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-violet">
            Checkout
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
            Review your order.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Confirm the products and totals below before payment. No payment
            has been taken yet.
          </p>
        </div>

        {loading ? (
          <div className="mt-10 flex items-center justify-center gap-2 rounded-[1.6rem] border border-border/80 bg-card p-12 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Preparing your order summary…
          </div>
        ) : loadError ? (
          <div className="mt-10 rounded-[1.6rem] border border-border/80 bg-card p-8 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-border bg-secondary text-amber-600 dark:text-amber-300">
              <TriangleAlert className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-semibold tracking-[-0.03em] text-card-foreground">
              {productId ? "Product unavailable" : "Unable to load checkout"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {loadError}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <Button
                type="button"
                onClick={retryLoad}
                className="h-10 rounded-full px-5 text-sm font-semibold"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Try again
              </Button>
              <Link
                href={productId ? "/explore" : "/cart"}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-10 rounded-full px-5 text-sm font-semibold"
                )}
              >
                {productId ? "Explore products" : "Back to cart"}
              </Link>
            </div>
          </div>
        ) : summary && summary.items.length === 0 ? (
          <div className="mt-10 rounded-[1.6rem] border border-dashed border-border/80 bg-card/60 p-10 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-border bg-secondary text-violet">
              <ShoppingBag className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-semibold tracking-[-0.03em] text-card-foreground">
              Nothing to check out yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {summary.unavailableItems.length > 0
                ? "The items in your cart are no longer available for purchase. Review your cart or explore other approved products."
                : "Add an approved product to your cart, or choose Buy Now on a product details page."}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <Link
                href="/explore"
                className={cn(
                  buttonVariants(),
                  "h-10 rounded-full px-5 text-sm font-semibold"
                )}
              >
                Explore products
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/cart"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-10 rounded-full px-5 text-sm font-semibold"
                )}
              >
                Review cart
              </Link>
            </div>
          </div>
        ) : summary ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-semibold tracking-[-0.03em] text-foreground">
                  Order items ({summary.itemCount})
                </h2>
                <span className="rounded-full border border-border/80 bg-card px-3 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {summary.mode === "buy_now" ? "Buy Now" : "Cart checkout"}
                </span>
              </div>

              {summary.unavailableItems.length > 0 ? (
                <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
                  <TriangleAlert
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">
                      {summary.unavailableItems.length === 1
                        ? "1 cart item is no longer available"
                        : `${summary.unavailableItems.length} cart items are no longer available`}
                    </p>
                    <p className="mt-0.5 text-xs leading-5">
                      Unavailable items are excluded from this order summary.{" "}
                      <Link
                        href="/cart"
                        className="font-semibold underline underline-offset-4"
                      >
                        Review your cart
                      </Link>
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="mt-4 space-y-3">
                {summary.items.map((item) => {
                  const thumbnailUrl =
                    resolveAssetUrl(item.thumbnailUrl) ??
                    "/images/products/ui-dashboard.jpg"
                  const discountPercent = getDiscountPercent(
                    item.regularPrice,
                    item.discountPrice
                  )

                  return (
                    <article
                      key={item.productId}
                      className="flex gap-4 rounded-[1.4rem] border border-border/80 bg-card p-4 shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)]"
                    >
                      <Link
                        href={`/explore/products/${item.productId}`}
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
                        <p className="truncate text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                          Sold by {item.seller.storeName}
                        </p>
                        <Link
                          href={`/explore/products/${item.productId}`}
                          className="mt-1 block rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                          <h3 className="font-display text-lg font-semibold leading-snug tracking-tight text-card-foreground">
                            {item.name}
                          </h3>
                        </Link>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {item.fileType} · Qty {item.quantity}
                        </p>

                        <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                          <span className="font-display text-base font-bold tracking-[-0.03em] text-card-foreground">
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

                      <div className="shrink-0 text-right">
                        <p className="font-display text-base font-bold tracking-[-0.02em] text-card-foreground">
                          {formatBDT(item.lineTotal)}
                        </p>
                        {item.lineDiscount > 0 ? (
                          <p className="mt-1 text-[0.68rem] font-medium text-emerald-700 dark:text-emerald-300">
                            −{formatBDT(item.lineDiscount)}
                          </p>
                        ) : null}
                      </div>
                    </article>
                  )
                })}
              </div>

              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-border/80 bg-card/70 p-4 text-xs leading-5 text-muted-foreground">
                <ShieldCheck
                  className="mt-0.5 size-4 shrink-0 text-violet"
                  aria-hidden="true"
                />
                <p>
                  Prices come from the current approved product listings.
                  Buy Now shows only this product and leaves your cart
                  unchanged.
                </p>
              </div>
            </div>

            <aside className="h-fit rounded-[1.5rem] border border-border/80 bg-card p-5 shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)] lg:sticky lg:top-24">
              <h2 className="font-display text-lg font-semibold tracking-tight text-card-foreground">
                Order summary
              </h2>

              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="font-semibold text-card-foreground">
                    {formatBDT(summary.subtotal)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-muted-foreground">Applicable Discount</dt>
                  <dd className="font-semibold text-emerald-700 dark:text-emerald-300">
                    {summary.discountTotal > 0
                      ? `−${formatBDT(summary.discountTotal)}`
                      : formatBDT(0)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t border-border/70 pt-3">
                  <dt className="font-semibold text-card-foreground">
                    Final Amount
                  </dt>
                  <dd className="font-display text-2xl font-bold tracking-[-0.03em] text-card-foreground">
                    {formatBDT(summary.totalAmount)}
                  </dd>
                </div>
              </dl>

              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                All amounts are in BDT (৳) for a one-time purchase.
              </p>

              <Button
                type="button"
                onClick={() => void handleProceedToPayment()}
                disabled={paying}
                className="mt-5 h-11 w-full rounded-full text-sm font-semibold"
              >
                {paying ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <CreditCard className="size-4" aria-hidden="true" />
                )}
                {paying ? "Redirecting to SSLCOMMERZ…" : "Proceed to Payment"}
              </Button>
              {paymentError ? (
                <p
                  role="alert"
                  className="mt-2 text-center text-xs leading-5 text-destructive"
                >
                  {paymentError}
                </p>
              ) : null}
              <p className="mt-2 text-center text-[0.72rem] leading-5 text-muted-foreground">
                You will be redirected to SSLCOMMERZ to pay{" "}
                {formatBDT(summary.totalAmount)} in BDT. Orders are marked paid
                only after server-side payment verification.
              </p>

              <div className="mt-4 border-t border-border/70 pt-4 text-center">
                <Link
                  href={summary.mode === "buy_now" && productId ? backHref : "/cart"}
                  className="text-xs font-semibold text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
                >
                  {summary.mode === "buy_now"
                    ? "Back to product"
                    : "Edit cart"}
                </Link>
              </div>
            </aside>
          </div>
        ) : null}
      </div>
    </section>
  )
}
