"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  Check,
  CreditCard,
  Loader2,
  RefreshCw,
  ShieldCheck,
  TriangleAlert,
  X,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { ApiError, apiFetch } from "@/lib/api/client"
import { loginPathForNext } from "@/lib/auth/roles"
import { formatBDT } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { PaymentReceiptEnvelope } from "@/types/payments"

export type PaymentResultVariant = "success" | "failed" | "cancelled"

type ResultState = "paid" | "pending" | "failed" | "cancelled" | "unknown"

interface PaymentResultViewProps {
  variant: PaymentResultVariant
  orderNumber: string | null
  dashboardHref: string
}

function formatDateTime(isoDate: string | null): string {
  if (!isoDate) {
    return "—"
  }

  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) {
    return "—"
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

const stateCopy: Record<
  ResultState,
  { eyebrow: string; title: string; description: string }
> = {
  paid: {
    eyebrow: "Payment verified",
    title: "Payment successful",
    description:
      "Your payment was validated on the server with SSLCOMMERZ. This order is confirmed and your purchased products are now in your account.",
  },
  pending: {
    eyebrow: "Payment pending",
    title: "Confirming your payment",
    description:
      "We have not received final server-side confirmation from SSLCOMMERZ yet. This order is marked paid only after verification succeeds.",
  },
  failed: {
    eyebrow: "Payment failed",
    title: "Payment failed",
    description:
      "This order was not marked paid. If money left your account, wait a moment for confirmation or contact support with your order reference.",
  },
  cancelled: {
    eyebrow: "Payment cancelled",
    title: "Payment cancelled",
    description:
      "The payment was cancelled before completion and this order was not marked paid. No products were granted for it.",
  },
  unknown: {
    eyebrow: "Payment result",
    title: "Payment status unavailable",
    description:
      "We could not find an order reference for this result. Open this page from the checkout result, or check your dashboard for order status.",
  },
}

export function PaymentResultView({
  variant,
  orderNumber,
  dashboardHref,
}: PaymentResultViewProps) {
  const router = useRouter()
  const [receipt, setReceipt] = useState<PaymentReceiptEnvelope["data"] | null>(
    null
  )
  const [loading, setLoading] = useState(Boolean(orderNumber))
  const [loadError, setLoadError] = useState<string | null>(null)

  const nextPath = orderNumber
    ? `/payment/${variant}?orderNumber=${encodeURIComponent(orderNumber)}`
    : `/payment/${variant}`

  const loadReceipt = useCallback(async () => {
    if (!orderNumber) {
      setLoading(false)
      return
    }

    try {
      const response = await apiFetch<PaymentReceiptEnvelope>(
        `/api/payments/orders/${encodeURIComponent(orderNumber)}`
      )
      setReceipt(response.data)
      setLoadError(null)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace(loginPathForNext(nextPath))
        return
      }

      if (error instanceof ApiError && error.status === 404) {
        setReceipt(null)
        setLoadError("Order not found for this account.")
        return
      }

      setLoadError(
        error instanceof Error
          ? error.message
          : "Unable to load this order."
      )
    } finally {
      setLoading(false)
    }
  }, [nextPath, orderNumber, router])

  useEffect(() => {
    // Loading the order receipt is the external synchronization here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadReceipt()
  }, [loadReceipt])

  function retryLoad() {
    if (!orderNumber) {
      return
    }
    setLoading(true)
    setLoadError(null)
    void loadReceipt()
  }

  const order = receipt?.order ?? null
  const payment = receipt?.payment ?? null
  const isPaid = order?.status === "paid" && payment?.status === "paid"

  const state: ResultState = isPaid
    ? "paid"
    : order
      ? order.status === "pending"
        ? "pending"
        : order.status === "cancelled"
          ? "cancelled"
          : "failed"
      : variant === "success"
        ? "unknown"
        : variant

  const isLoadingOrder = Boolean(orderNumber) && loading && !receipt && !loadError
  const copy = isLoadingOrder
    ? {
        eyebrow: "Payment result",
        title: "Confirming your payment",
        description:
          "Loading the verified status of your order from PixelMart.",
      }
    : stateCopy[state]
  const isPending = state === "pending"

  return (
    <section className="px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-16">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-[1.6rem] border border-border/80 bg-card p-6 shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)] sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <span
              className={cn(
                "grid size-14 shrink-0 place-items-center rounded-2xl border",
                state === "paid" &&
                  "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                (isLoadingOrder || state === "pending") &&
                  "border-violet/30 bg-violet/10 text-violet",
                state === "failed" &&
                  "border-destructive/30 bg-destructive/10 text-destructive",
                state === "cancelled" &&
                  "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
                state === "unknown" &&
                  "border-border bg-secondary text-muted-foreground"
              )}
            >
              {isLoadingOrder ? (
                <Loader2 className="size-6 animate-spin" aria-hidden="true" />
              ) : state === "paid" ? (
                <Check className="size-6" aria-hidden="true" />
              ) : state === "pending" ? (
                <Loader2 className="size-6 animate-spin" aria-hidden="true" />
              ) : state === "failed" ? (
                <TriangleAlert className="size-6" aria-hidden="true" />
              ) : state === "cancelled" ? (
                <X className="size-6" aria-hidden="true" />
              ) : (
                <CreditCard className="size-6" aria-hidden="true" />
              )}
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-violet">
                {copy.eyebrow}
              </p>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
                {copy.title}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                {copy.description}
              </p>

              {orderNumber ? (
                <p className="mt-3 text-xs font-medium text-muted-foreground">
                  Order reference:{" "}
                  <span className="font-semibold text-card-foreground">
                    {orderNumber}
                  </span>
                </p>
              ) : null}
            </div>
          </div>

          {orderNumber && loading ? (
            <div className="mt-6 flex items-center gap-2 rounded-2xl border border-border/80 bg-secondary/40 p-4 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Loading order details…
            </div>
          ) : null}

          {loadError ? (
            <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <TriangleAlert
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{loadError}</span>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={retryLoad}
                className="h-9 shrink-0 rounded-full px-4 text-xs font-semibold"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : null}

          {order ? (
            <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
              <div>
                <h2 className="font-display text-lg font-semibold tracking-[-0.03em] text-card-foreground">
                  Order details
                </h2>

                <dl className="mt-4 grid gap-3 rounded-2xl border border-border/80 bg-secondary/30 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      Order ID
                    </dt>
                    <dd className="mt-1 font-mono text-xs font-semibold text-card-foreground">
                      {order.orderNumber}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      Payment status
                    </dt>
                    <dd className="mt-1 font-semibold capitalize text-card-foreground">
                      {payment?.status ?? order.status}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      Transaction ID
                    </dt>
                    <dd className="mt-1 break-all font-mono text-xs font-semibold text-card-foreground">
                      {payment?.transactionId ?? "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      {isPaid ? "Validation date" : "Order date"}
                    </dt>
                    <dd className="mt-1 font-semibold text-card-foreground">
                      {formatDateTime(
                        isPaid
                          ? (payment?.validatedAt ?? order.paidAt)
                          : order.createdAt
                      )}
                    </dd>
                  </div>
                </dl>

                <h3 className="mt-5 font-display text-base font-semibold tracking-[-0.02em] text-card-foreground">
                  Purchased products
                </h3>
                <div className="mt-3 space-y-2.5">
                  {order.items.map((item) => (
                    <article
                      key={item.productId}
                      className="flex items-start justify-between gap-4 rounded-2xl border border-border/80 bg-card p-4"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/explore/products/${item.productId}`}
                          className="rounded-sm font-display text-base font-semibold text-card-foreground outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                          {item.productName}
                        </Link>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Sold by {item.sellerStoreName} · Qty {item.quantity}
                        </p>
                      </div>
                      <p className="shrink-0 font-display text-base font-bold tracking-[-0.02em] text-card-foreground">
                        {formatBDT(item.lineTotal)}
                      </p>
                    </article>
                  ))}
                </div>
              </div>

              <aside className="h-fit rounded-2xl border border-border/80 bg-secondary/30 p-4">
                <h2 className="font-display text-base font-semibold tracking-[-0.02em] text-card-foreground">
                  Order summary
                </h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-muted-foreground">Subtotal</dt>
                    <dd className="font-semibold text-card-foreground">
                      {formatBDT(order.subtotal)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-muted-foreground">Discount</dt>
                    <dd className="font-semibold text-emerald-700 dark:text-emerald-300">
                      {order.discountTotal > 0
                        ? `−${formatBDT(order.discountTotal)}`
                        : formatBDT(0)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 border-t border-border/70 pt-3">
                    <dt className="font-semibold text-card-foreground">
                      {isPaid ? "Amount paid" : "Final amount"}
                    </dt>
                    <dd className="font-display text-xl font-bold tracking-[-0.03em] text-card-foreground">
                      {formatBDT(order.totalAmount)}
                    </dd>
                  </div>
                </dl>
                <p className="mt-3 flex items-start gap-2 text-[0.7rem] leading-5 text-muted-foreground">
                  <ShieldCheck
                    className="mt-0.5 size-3.5 shrink-0 text-violet"
                    aria-hidden="true"
                  />
                  Orders are marked paid only after SSLCOMMERZ server-side
                  validation of amount and currency.
                </p>
              </aside>
            </div>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center gap-2.5 border-t border-border/70 pt-5">
            {isLoadingOrder ? (
              <Link
                href={dashboardHref}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-10 rounded-full px-5 text-sm font-semibold"
                )}
              >
                Go to dashboard
              </Link>
            ) : state === "paid" ? (
              <>
                <Link
                  href={dashboardHref}
                  className={cn(
                    buttonVariants(),
                    "h-10 rounded-full px-5 text-sm font-semibold"
                  )}
                >
                  Go to dashboard
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/explore"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-10 rounded-full px-5 text-sm font-semibold"
                  )}
                >
                  Explore more products
                </Link>
              </>
            ) : isPending ? (
              <>
                <Button
                  type="button"
                  onClick={retryLoad}
                  disabled={loading || !orderNumber}
                  className="h-10 rounded-full px-5 text-sm font-semibold"
                >
                  {loading ? (
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <RefreshCw className="size-4" aria-hidden="true" />
                  )}
                  Refresh status
                </Button>
                <Link
                  href={dashboardHref}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-10 rounded-full px-5 text-sm font-semibold"
                  )}
                >
                  Go to dashboard
                </Link>
              </>
            ) : (
              <>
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
                  href={dashboardHref}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-10 rounded-full px-5 text-sm font-semibold"
                  )}
                >
                  Go to dashboard
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
