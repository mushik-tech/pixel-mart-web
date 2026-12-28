"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  Check,
  Clock3,
  CreditCard,
  Eye,
  Loader2,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  X,
  XCircle,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { apiFetch } from "@/lib/api/client"
import { formatBDT } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { BuyerOrdersEnvelope } from "@/types/orders"
import type {
  OrderStatus,
  PaymentReceipt,
  PaymentReceiptEnvelope,
  PaymentStatus,
} from "@/types/payments"

const statusStyles: Record<PaymentStatus, string> = {
  paid: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  pending: "bg-amber-500/10 text-amber-800 dark:text-amber-200",
  failed: "bg-destructive/10 text-destructive",
  cancelled: "bg-secondary text-muted-foreground",
}

function formatDateTime(value: string | null) {
  if (!value) return "—"

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date)
}

function statusLabel(status: PaymentStatus | OrderStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback
}

function StatusBadge({ status }: { status: PaymentStatus | OrderStatus | null }) {
  if (!status) {
    return (
      <span className="inline-flex rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-muted-foreground">
        Unavailable
      </span>
    )
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        statusStyles[status]
      )}
    >
      {status === "paid" ? (
        <Check className="size-3.5" aria-hidden="true" />
      ) : status === "pending" ? (
        <Clock3 className="size-3.5" aria-hidden="true" />
      ) : status === "failed" ? (
        <XCircle className="size-3.5" aria-hidden="true" />
      ) : (
        <X className="size-3.5" aria-hidden="true" />
      )}
      {statusLabel(status)}
    </span>
  )
}

export function BuyerPurchasesTable() {
  const [orders, setOrders] = useState<BuyerOrdersEnvelope["data"]["orders"]>(
    []
  )
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [selectedReceipt, setSelectedReceipt] =
    useState<PaymentReceipt | null>(null)

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setLoadError(null)

    try {
      const response = await apiFetch<BuyerOrdersEnvelope>("/api/orders")
      setOrders(response.data.orders)
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Unable to load your purchases. Please try again."
      )
      setLoadError(message)
      toast.add({
        type: "error",
        title: "Unable to load purchases",
        description: message,
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Fetching the buyer's orders is the external synchronization.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadOrders()
  }, [loadOrders])

  async function viewDetails(orderNumber: string) {
    setDetailsLoading(true)
    setSelectedReceipt(null)

    try {
      const response = await apiFetch<PaymentReceiptEnvelope>(
        `/api/payments/orders/${encodeURIComponent(orderNumber)}`
      )
      setSelectedReceipt(response.data)
    } catch (error) {
      toast.add({
        type: "error",
        title: "Unable to load order details",
        description: getErrorMessage(error, "Please try again."),
      })
    } finally {
      setDetailsLoading(false)
    }
  }

  return (
    <section aria-labelledby="buyer-purchases-title" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-violet uppercase">
            Buyer dashboard
          </p>
          <h1
            id="buyer-purchases-title"
            className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl"
          >
            My Purchases
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            View your orders, purchased products, payment status, order status,
            and transaction information. Only orders placed by your account
            appear here.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => void loadOrders()}
          disabled={loading}
          className="h-10 self-start rounded-full px-4 text-sm font-semibold sm:self-auto"
        >
          {loading ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <RefreshCw aria-hidden="true" />
          )}
          Refresh
        </Button>
      </div>

      {loadError ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-4 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex gap-3">
            <AlertTriangle
              className="mt-0.5 size-5 shrink-0 text-destructive"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-foreground">
                Unable to load your purchases
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{loadError}</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadOrders()}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw aria-hidden="true" />
            )}
            Try again
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border/80 bg-card">
          <div className="flex items-center justify-between gap-4 border-b border-border/70 px-4 py-3 sm:px-5">
            <p className="text-sm font-semibold text-foreground">
              Your orders{" "}
              <span className="text-muted-foreground">({orders.length})</span>
            </p>
            {loading ? (
              <Loader2
                className="size-4 animate-spin text-muted-foreground"
                aria-label="Loading purchases"
              />
            ) : null}
          </div>

          <Table className="min-w-[1080px] text-left">
            <TableHeader className="bg-secondary/45 text-xs tracking-wide text-muted-foreground uppercase">
              <TableRow>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Order ID
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Purchase Date
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Purchased Products
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Total Amount
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Payment Status
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Order Status
                </TableHead>
                <TableHead
                  scope="col"
                  className="px-5 py-3 text-right font-semibold"
                >
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-border/70">
              {orders.map((order) => {
                const sellers = Array.from(
                  new Set(order.items.map((item) => item.sellerStoreName))
                )

                return (
                  <TableRow key={order.orderNumber} className="align-top">
                    <TableCell className="px-5 py-4">
                      <p className="font-mono text-xs font-semibold text-foreground">
                        {order.orderNumber}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {order.itemCount}{" "}
                        {order.itemCount === 1 ? "product" : "products"}
                      </p>
                    </TableCell>
                    <TableCell className="px-5 py-4 whitespace-nowrap text-muted-foreground">
                      {formatDateTime(order.paidAt ?? order.createdAt)}
                    </TableCell>
                    <TableCell className="px-5 py-4">
                      <ul className="max-w-80 space-y-1">
                        {order.items.slice(0, 3).map((item) => (
                          <li
                            key={item.productId}
                            className="text-sm leading-5 font-medium text-foreground"
                          >
                            {item.productName}
                            {item.quantity > 1 ? (
                              <span className="font-normal text-muted-foreground">
                                {" "}
                                × {item.quantity}
                              </span>
                            ) : null}
                          </li>
                        ))}
                        {order.items.length > 3 ? (
                          <li className="text-xs text-muted-foreground">
                            +{order.items.length - 3} more{" "}
                            {order.items.length - 3 === 1
                              ? "product"
                              : "products"}
                          </li>
                        ) : null}
                      </ul>
                      <p className="mt-1.5 max-w-80 truncate text-xs text-muted-foreground">
                        Sold by {sellers.join(", ")}
                      </p>
                    </TableCell>
                    <TableCell className="px-5 py-4 whitespace-nowrap font-semibold text-foreground">
                      {formatBDT(order.totalAmount)}
                    </TableCell>
                    <TableCell className="px-5 py-4">
                      <StatusBadge status={order.paymentStatus} />
                    </TableCell>
                    <TableCell className="px-5 py-4">
                      <StatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="px-5 py-4 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`View order details for ${order.orderNumber}`}
                        onClick={() => void viewDetails(order.orderNumber)}
                        disabled={detailsLoading}
                      >
                        <Eye aria-hidden="true" />
                        View details
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}

              {loading && orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="px-5 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                      <Loader2
                        className="size-4 animate-spin text-violet"
                        aria-hidden="true"
                      />
                      Loading your orders...
                    </div>
                  </TableCell>
                </TableRow>
              ) : null}

              {!loading && orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="px-5 py-14 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-2 text-muted-foreground">
                      <ShoppingBag className="size-6" aria-hidden="true" />
                      <p className="font-medium text-foreground">
                        No purchases yet
                      </p>
                      <p className="text-sm leading-6">
                        Orders you place will appear here with their products,
                        payment status, and transaction details.
                      </p>
                      <Link
                        href="/explore"
                        className={cn(
                          buttonVariants({ size: "sm" }),
                          "mt-2 rounded-full"
                        )}
                      >
                        Explore products
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </div>
      )}

      {detailsLoading ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-background/70"
          role="status"
        >
          <Loader2
            className="size-6 animate-spin text-violet"
            aria-label="Loading order details"
          />
        </div>
      ) : null}

      {selectedReceipt ? (
        <OrderDetailsDialog
          receipt={selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
        />
      ) : null}
    </section>
  )
}

function OrderDetailsDialog({
  receipt,
  onClose,
}: {
  receipt: PaymentReceipt
  onClose: () => void
}) {
  const { order, payment } = receipt

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-foreground/30 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="buyer-order-details-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-border bg-background p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.14em] text-violet uppercase">
              Order details
            </p>
            <h2
              id="buyer-order-details-title"
              className="mt-2 font-display text-2xl font-semibold break-words text-foreground"
            >
              {order.orderNumber}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={order.status} />
              <span className="text-xs font-medium text-muted-foreground">
                Payment
              </span>
              <StatusBadge status={payment?.status ?? null} />
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close order details"
            onClick={onClose}
          >
            <X aria-hidden="true" />
          </Button>
        </div>

        <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Detail label="Order ID" value={order.orderNumber} mono />
          <Detail
            label="Purchase date"
            value={formatDateTime(order.paidAt ?? order.createdAt)}
          />
          <Detail label="Order date" value={formatDateTime(order.createdAt)} />
          <Detail
            label="Transaction date"
            value={formatDateTime(payment?.validatedAt ?? order.paidAt)}
          />
        </dl>

        {order.status === "failed" && order.failedAt ? (
          <p className="mt-3 text-xs text-muted-foreground">
            Payment failed on {formatDateTime(order.failedAt)}
          </p>
        ) : null}
        {order.status === "cancelled" && order.cancelledAt ? (
          <p className="mt-3 text-xs text-muted-foreground">
            Payment cancelled on {formatDateTime(order.cancelledAt)}
          </p>
        ) : null}

        <div className="mt-6 rounded-2xl border border-border/80 bg-secondary/30 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 font-display text-base font-semibold tracking-[-0.02em] text-card-foreground">
              <CreditCard className="size-4 text-violet" aria-hidden="true" />
              Transaction information
            </h3>
            <StatusBadge status={payment?.status ?? null} />
          </div>

          <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Detail
              label="Payment gateway"
              value={payment ? payment.gateway.toUpperCase() : "—"}
            />
            <Detail
              label="Transaction ID"
              value={payment?.transactionId ?? "—"}
              mono
            />
            <Detail
              label="Amount"
              value={formatBDT(payment?.amount ?? order.totalAmount)}
            />
            <Detail
              label="Currency"
              value={payment?.currency ?? order.currency}
            />
            <Detail
              label="Validation date"
              value={formatDateTime(payment?.validatedAt ?? null)}
            />
            <Detail
              label="Gateway status"
              value={payment?.gatewayMeta?.gatewayStatus ?? "—"}
            />
            {payment?.gatewayMeta?.bankTransactionId ? (
              <Detail
                label="Bank transaction ID"
                value={payment.gatewayMeta.bankTransactionId}
                mono
              />
            ) : null}
          </dl>
        </div>

        <div className="mt-6">
          <h3 className="font-display text-base font-semibold tracking-[-0.02em] text-card-foreground">
            Purchased products
          </h3>
          <div className="mt-3 space-y-2.5">
            {order.items.map((item) => (
              <article
                key={item.productId}
                className="flex flex-col gap-2 rounded-2xl border border-border/80 bg-card p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0">
                  <Link
                    href={`/explore/products/${item.productId}`}
                    className="rounded-sm font-display text-base font-semibold text-card-foreground outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {item.productName}
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Sold by {item.sellerStoreName} · Qty {item.quantity} ·{" "}
                    {formatBDT(item.unitPaidPrice)} each
                  </p>
                </div>
                <p className="shrink-0 font-display text-base font-bold tracking-[-0.02em] text-card-foreground">
                  {formatBDT(item.lineTotal)}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-4 rounded-2xl border border-border/80 bg-card p-4 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-center">
          <p className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0 text-violet"
              aria-hidden="true"
            />
            Orders are marked paid only after SSLCOMMERZ server-side validation
            confirms the amount and currency. Summary amounts are in BDT.
          </p>
          <dl className="space-y-2.5 text-sm">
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
            <div className="flex items-baseline justify-between gap-4 border-t border-border/70 pt-2.5">
              <dt className="font-semibold text-card-foreground">
                {order.status === "paid" ? "Amount paid" : "Total amount"}
              </dt>
              <dd className="font-display text-lg font-bold tracking-[-0.03em] text-card-foreground">
                {formatBDT(order.totalAmount)}
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  )
}

function Detail({
  label,
  value,
  mono = false,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="min-w-0 rounded-xl border border-border/70 bg-card p-3">
      <dt className="text-[0.65rem] font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd
        className={cn(
          "mt-1 text-sm font-medium break-words text-foreground",
          mono && "font-mono text-xs"
        )}
      >
        {value}
      </dd>
    </div>
  )
}
