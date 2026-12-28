"use client"

import { useCallback, useEffect, useState } from "react"
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  X,
  XCircle,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import type {
  AdminOrderDetail,
  AdminOrderDetailResponse,
  AdminOrderListItem,
  AdminOrderListResponse,
} from "@/types/admin-orders"
import type { AdminPaymentAttempt } from "@/types/admin-payments"
import type { OrderStatus, PaymentStatus } from "@/types/payments"

const statusOptions: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
]

const statusFilterOptions = [
  { value: "all", label: "All statuses" },
  ...statusOptions,
]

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

function labelForStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback
}

function StatusBadge({ status }: { status: OrderStatus | PaymentStatus }) {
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
      {labelForStatus(status)}
    </span>
  )
}

function buildOrderActivities(order: AdminOrderDetail) {
  const activities: {
    key: string
    at: string
    title: string
    detail: string
  }[] = [
    {
      key: "created",
      at: order.createdAt,
      title: "Order created",
      detail: `${order.itemCount} ${order.itemCount === 1 ? "item" : "items"} · ${formatBDT(order.totalAmount)}`,
    },
  ]

  for (const attempt of order.payment?.attempts ?? []) {
    activities.push({
      key: `attempt-${attempt.attemptNumber}-initiated`,
      at: attempt.initiatedAt,
      title: `Payment attempt #${attempt.attemptNumber} initiated`,
      detail: `${attempt.gatewayTransactionId} · ${formatBDT(attempt.amount)}`,
    })

    if (attempt.completedAt) {
      activities.push({
        key: `attempt-${attempt.attemptNumber}-completed`,
        at: attempt.completedAt,
        title: `Payment attempt #${attempt.attemptNumber} ${attemptStatusLabel(attempt.status)}`,
        detail: attempt.gatewayStatus
          ? `Gateway status: ${attempt.gatewayStatus}`
          : attempt.gatewayTransactionId,
      })
    }
  }

  if (order.paidAt) {
    activities.push({
      key: "paid",
      at: order.paidAt,
      title: "Order marked paid",
      detail: "Server-side SSLCOMMERZ verification confirmed the payment.",
    })
  }

  if (order.failedAt) {
    activities.push({
      key: "failed",
      at: order.failedAt,
      title: "Order marked failed",
      detail: "The payment attempt was not completed successfully.",
    })
  }

  if (order.cancelledAt) {
    activities.push({
      key: "cancelled",
      at: order.cancelledAt,
      title: "Order marked cancelled",
      detail: "The payment attempt was cancelled.",
    })
  }

  return activities.sort(
    (first, second) =>
      new Date(first.at).getTime() - new Date(second.at).getTime()
  )
}

function attemptStatusLabel(status: AdminPaymentAttempt["status"]) {
  return labelForStatus(status)
}

export function AdminOrdersTable() {
  const [orders, setOrders] = useState<AdminOrderListItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderDetail | null>(
    null
  )

  const loadOrders = useCallback(async () => {
    const query = new URLSearchParams({ page: String(page) })
    if (search.trim()) query.set("search", search.trim())
    if (statusFilter) query.set("status", statusFilter)

    setLoading(true)
    setLoadError(null)

    try {
      const response = await apiFetch<{
        success: true
        data: AdminOrderListResponse
      }>(`/api/admin/orders?${query.toString()}`)
      setOrders(response.data.orders)
      setTotal(response.data.total)
      setPageSize(response.data.pageSize)
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Unable to load orders. Please try again."
      )
      setLoadError(message)
      toast.add({
        type: "error",
        title: "Unable to load orders",
        description: message,
      })
    } finally {
      setLoading(false)
    }
  }, [page, search, statusFilter])

  useEffect(() => {
    // Fetching orders for Admin management is the external synchronization.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadOrders()
  }, [loadOrders])

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  async function viewDetails(orderNumber: string) {
    setDetailsLoading(true)
    setSelectedOrder(null)

    try {
      const response = await apiFetch<{
        success: true
        data: AdminOrderDetailResponse
      }>(`/api/admin/orders/${encodeURIComponent(orderNumber)}`)
      setSelectedOrder(response.data.order)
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
    <section aria-labelledby="admin-orders-title" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-violet uppercase">
            Administration
          </p>
          <h1
            id="admin-orders-title"
            className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl"
          >
            Order management
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Review every order with buyer information, purchased products,
            totals, and status. View order details and monitor order and
            payment activity. Orders become paid only through server-side
            SSLCOMMERZ verification and cannot be manually marked paid.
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

      <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search orders by Order ID or buyer email</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search Order ID or Buyer email"
            className="h-10 rounded-xl pl-9"
          />
        </label>
        <div className="sm:w-44">
          <span className="sr-only">Filter orders by status</span>
          <Select
            items={statusFilterOptions}
            value={statusFilter || "all"}
            onValueChange={(value) => {
              setStatusFilter(value === "all" ? "" : String(value ?? ""))
              setPage(1)
            }}
          >
            <SelectTrigger aria-label="Filter by order status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {statusOptions.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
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
                Unable to load orders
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
          <div className="flex items-center justify-between border-b border-border/70 px-4 py-3 sm:px-5">
            <p className="text-sm font-semibold text-foreground">
              All orders{" "}
              <span className="text-muted-foreground">({total})</span>
            </p>
            {loading ? (
              <Loader2
                className="size-4 animate-spin text-muted-foreground"
                aria-label="Loading orders"
              />
            ) : null}
          </div>

          <Table className="min-w-[1120px] text-left">
            <TableHeader className="bg-secondary/45 text-xs tracking-wide text-muted-foreground uppercase">
              <TableRow>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Order ID
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Buyer
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Purchased Products
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Total Amount
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Order Status
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Order Date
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
              {orders.map((order) => (
                <TableRow key={order.id} className="align-top">
                  <TableCell className="px-5 py-4">
                    <p className="font-mono text-xs font-semibold text-foreground">
                      {order.orderNumber}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {order.itemCount}{" "}
                      {order.itemCount === 1 ? "item" : "items"}
                    </p>
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <p className="max-w-48 text-sm font-medium text-foreground">
                      {order.buyer.name || "Unknown buyer"}
                    </p>
                    <p className="mt-0.5 max-w-56 text-xs break-words text-muted-foreground">
                      {order.buyer.email || "—"}
                    </p>
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <ul className="max-w-72 space-y-1">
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
                  </TableCell>
                  <TableCell className="px-5 py-4 font-semibold whitespace-nowrap text-foreground">
                    {formatBDT(order.totalAmount)}
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="px-5 py-4 whitespace-nowrap text-muted-foreground">
                    {formatDateTime(order.createdAt)}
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
              ))}

              {loading && orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="px-5 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                      <Loader2
                        className="size-4 animate-spin text-violet"
                        aria-hidden="true"
                      />
                      Loading orders...
                    </div>
                  </TableCell>
                </TableRow>
              ) : null}

              {!loading && orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="px-5 py-12 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-2 text-muted-foreground">
                      <Search className="size-5" aria-hidden="true" />
                      <p className="font-medium text-foreground">
                        No orders found
                      </p>
                      <p className="text-sm">
                        Try another Order ID, Buyer email, or status.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>

          <div className="flex flex-col gap-3 border-t border-border/70 px-4 py-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p>
              {total === 0
                ? "No orders"
                : `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)} of ${total}`}
            </p>
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1 || loading}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                <ChevronLeft aria-hidden="true" />
                Previous
              </Button>
              <span className="min-w-20 text-center">
                Page {page} of {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((value) => value + 1)}
              >
                Next
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
          </div>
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

      {selectedOrder ? (
        <OrderDetailsDialog
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      ) : null}
    </section>
  )
}

function OrderDetailsDialog({
  order,
  onClose,
}: {
  order: AdminOrderDetail
  onClose: () => void
}) {
  const activities = buildOrderActivities(order)
  const payment = order.payment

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
        aria-labelledby="admin-order-details-title"
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-border bg-background p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.14em] text-violet uppercase">
              Order details
            </p>
            <h2
              id="admin-order-details-title"
              className="mt-2 font-display text-2xl font-semibold break-words text-foreground"
            >
              {order.orderNumber}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={order.status} />
              <span className="text-xs font-medium text-muted-foreground">
                Payment
              </span>
              {payment ? (
                <StatusBadge status={payment.status} />
              ) : (
                <span className="inline-flex rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                  No record
                </span>
              )}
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
          <Detail
            label="Buyer name"
            value={order.buyer.name || "Unknown buyer"}
          />
          <Detail label="Buyer email" value={order.buyer.email || "—"} />
          <Detail label="Order date" value={formatDateTime(order.createdAt)} />
          <Detail label="Last updated" value={formatDateTime(order.updatedAt)} />
        </dl>

        <div className="mt-6">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold tracking-[-0.02em] text-card-foreground">
            <ShoppingBag className="size-4 text-violet" aria-hidden="true" />
            Purchased products ({order.itemCount})
          </h3>
          <div className="mt-3 space-y-2.5">
            {order.items.map((item) => (
              <article
                key={item.productId}
                className="flex flex-col gap-2 rounded-2xl border border-border/80 bg-card p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-display text-base font-semibold text-card-foreground">
                    {item.productName}
                  </p>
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

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border/80 bg-secondary/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 font-display text-base font-semibold tracking-[-0.02em] text-card-foreground">
                <CreditCard className="size-4 text-violet" aria-hidden="true" />
                Payment information
              </h3>
              {payment ? <StatusBadge status={payment.status} /> : null}
            </div>

            {payment ? (
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                <Detail
                  label="Transaction ID"
                  value={payment.transactionId ?? "—"}
                  mono
                />
                <Detail
                  label="Gateway"
                  value={payment.gateway.toUpperCase()}
                />
                <Detail
                  label="Amount"
                  value={formatBDT(payment.amount)}
                />
                <Detail label="Currency" value={payment.currency} />
                <Detail
                  label="Validation date"
                  value={formatDateTime(payment.validatedAt)}
                />
                <Detail
                  label="Validation ID"
                  value={payment.gatewayValidationId ?? "—"}
                  mono
                />
                <Detail
                  label="Gateway status"
                  value={payment.gatewayMeta?.gatewayStatus ?? "—"}
                />
                {payment.gatewayMeta?.bankTransactionId ? (
                  <Detail
                    label="Bank transaction ID"
                    value={payment.gatewayMeta.bankTransactionId}
                    mono
                  />
                ) : null}
              </dl>
            ) : (
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                No payment record exists for this order.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-border/80 bg-secondary/30 p-4">
            <h3 className="flex items-center gap-2 font-display text-base font-semibold tracking-[-0.02em] text-card-foreground">
              <Clock3 className="size-4 text-violet" aria-hidden="true" />
              Order activity
            </h3>
            <ol className="mt-4 space-y-4 border-l border-border/80 pl-5">
              {activities.map((activity) => (
                <li key={activity.key} className="relative">
                  <span
                    className="absolute top-1.5 -left-[1.4rem] size-2 rounded-full bg-violet"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-medium text-foreground">
                    {activity.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-5 break-words text-muted-foreground">
                    {formatDateTime(activity.at)} · {activity.detail}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-6 grid gap-4 rounded-2xl border border-border/80 bg-card p-4 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-center">
          <p className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0 text-violet"
              aria-hidden="true"
            />
            This view is read-only. Admins cannot change order or payment
            status. An order is marked paid only after server-side SSLCOMMERZ
            validation confirms the payment amount and currency.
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
