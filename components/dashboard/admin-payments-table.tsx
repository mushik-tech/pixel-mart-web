"use client"

import { useCallback, useEffect, useState } from "react"
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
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
  AdminPaymentDetail,
  AdminPaymentDetailResponse,
  AdminPaymentListItem,
  AdminPaymentListResponse,
  PaymentAttemptStatus,
} from "@/types/admin-payments"
import type { OrderStatus, PaymentStatus } from "@/types/payments"

const statusOptions: { value: PaymentStatus; label: string }[] = [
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

const attemptStatusStyles: Record<PaymentAttemptStatus, string> = {
  pending: "bg-amber-500/10 text-amber-800 dark:text-amber-200",
  verified: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  failed: "bg-destructive/10 text-destructive",
  cancelled: "bg-secondary text-muted-foreground",
  invalid: "bg-destructive/10 text-destructive",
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

function labelFor(status: string) {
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
      {labelFor(status)}
    </span>
  )
}

export function AdminPaymentsTable() {
  const [payments, setPayments] = useState<AdminPaymentListItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [selectedPayment, setSelectedPayment] =
    useState<AdminPaymentDetail | null>(null)

  const loadPayments = useCallback(async () => {
    const query = new URLSearchParams({ page: String(page) })
    if (search.trim()) query.set("search", search.trim())
    if (statusFilter) query.set("status", statusFilter)

    setLoading(true)
    setLoadError(null)

    try {
      const response = await apiFetch<{
        success: true
        data: AdminPaymentListResponse
      }>(`/api/admin/payments?${query.toString()}`)
      setPayments(response.data.payments)
      setTotal(response.data.total)
      setPageSize(response.data.pageSize)
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Unable to load payments. Please try again."
      )
      setLoadError(message)
      toast.add({
        type: "error",
        title: "Unable to load payments",
        description: message,
      })
    } finally {
      setLoading(false)
    }
  }, [page, search, statusFilter])

  useEffect(() => {
    // Fetching payments for Admin management is the external synchronization.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadPayments()
  }, [loadPayments])

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  async function viewDetails(paymentId: string) {
    setDetailsLoading(true)
    setSelectedPayment(null)

    try {
      const response = await apiFetch<{
        success: true
        data: AdminPaymentDetailResponse
      }>(`/api/admin/payments/${encodeURIComponent(paymentId)}`)
      setSelectedPayment(response.data.payment)
    } catch (error) {
      toast.add({
        type: "error",
        title: "Unable to load payment details",
        description: getErrorMessage(error, "Please try again."),
      })
    } finally {
      setDetailsLoading(false)
    }
  }

  return (
    <section aria-labelledby="admin-payments-title" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-violet uppercase">
            Administration
          </p>
          <h1
            id="admin-payments-title"
            className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl"
          >
            Payment management
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Review payment records, search by Transaction ID, filter by payment
            status, and inspect sanitized SSLCOMMERZ gateway validation details
            for support and auditing. Sensitive payment information is never
            stored or displayed.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => void loadPayments()}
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
          <span className="sr-only">Search payments by Transaction ID</span>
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
            placeholder="Search Transaction ID"
            className="h-10 rounded-xl pl-9"
          />
        </label>
        <div className="sm:w-44">
          <span className="sr-only">Filter payments by status</span>
          <Select
            items={statusFilterOptions}
            value={statusFilter || "all"}
            onValueChange={(value) => {
              setStatusFilter(value === "all" ? "" : String(value ?? ""))
              setPage(1)
            }}
          >
            <SelectTrigger aria-label="Filter by payment status">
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
                Unable to load payments
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{loadError}</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadPayments()}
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
              All payments{" "}
              <span className="text-muted-foreground">({total})</span>
            </p>
            {loading ? (
              <Loader2
                className="size-4 animate-spin text-muted-foreground"
                aria-label="Loading payments"
              />
            ) : null}
          </div>

          <Table className="min-w-[1180px] text-left">
            <TableHeader className="bg-secondary/45 text-xs tracking-wide text-muted-foreground uppercase">
              <TableRow>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Transaction ID
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Order ID
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Buyer
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Payment Gateway
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Amount
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Payment Status
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Validation Date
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
              {payments.map((payment) => (
                <TableRow key={payment.id} className="align-top">
                  <TableCell className="px-5 py-4">
                    <p className="max-w-52 font-mono text-xs font-semibold break-all text-foreground">
                      {payment.transactionId ?? "—"}
                    </p>
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <p className="font-mono text-xs font-semibold text-foreground">
                      {payment.orderNumber ?? "—"}
                    </p>
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <p className="max-w-48 text-sm font-medium text-foreground">
                      {payment.buyer.name || "Unknown buyer"}
                    </p>
                    <p className="mt-0.5 max-w-56 text-xs break-words text-muted-foreground">
                      {payment.buyer.email || "—"}
                    </p>
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <span className="inline-flex rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground">
                      {payment.gateway.toUpperCase()}
                    </span>
                  </TableCell>
                  <TableCell className="px-5 py-4 font-semibold whitespace-nowrap text-foreground">
                    {formatBDT(payment.amount)}
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <StatusBadge status={payment.status} />
                  </TableCell>
                  <TableCell className="px-5 py-4 whitespace-nowrap text-muted-foreground">
                    {formatDateTime(payment.validatedAt)}
                  </TableCell>
                  <TableCell className="px-5 py-4 text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-label={`View payment details for ${payment.transactionId ?? payment.orderNumber ?? "payment"}`}
                      onClick={() => void viewDetails(payment.id)}
                      disabled={detailsLoading}
                    >
                      <Eye aria-hidden="true" />
                      View details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}

              {loading && payments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="px-5 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                      <Loader2
                        className="size-4 animate-spin text-violet"
                        aria-hidden="true"
                      />
                      Loading payments...
                    </div>
                  </TableCell>
                </TableRow>
              ) : null}

              {!loading && payments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="px-5 py-12 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-2 text-muted-foreground">
                      <Search className="size-5" aria-hidden="true" />
                      <p className="font-medium text-foreground">
                        No payments found
                      </p>
                      <p className="text-sm">
                        Try another Transaction ID or payment status.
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
                ? "No payments"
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
            aria-label="Loading payment details"
          />
        </div>
      ) : null}

      {selectedPayment ? (
        <PaymentDetailsDialog
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
        />
      ) : null}
    </section>
  )
}

function PaymentDetailsDialog({
  payment,
  onClose,
}: {
  payment: AdminPaymentDetail
  onClose: () => void
}) {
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
        aria-labelledby="admin-payment-details-title"
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-border bg-background p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.14em] text-violet uppercase">
              Payment details
            </p>
            <h2
              id="admin-payment-details-title"
              className="mt-2 font-display text-2xl font-semibold break-all text-foreground"
            >
              {payment.transactionId ?? "Payment record"}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={payment.status} />
              <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                {payment.gateway.toUpperCase()}
              </span>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close payment details"
            onClick={onClose}
          >
            <X aria-hidden="true" />
          </Button>
        </div>

        <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Detail
            label="Transaction ID"
            value={payment.transactionId ?? "—"}
            mono
          />
          <Detail
            label="Order ID"
            value={payment.orderNumber ?? "—"}
            mono
          />
          <Detail
            label="Buyer name"
            value={payment.buyer.name || "Unknown buyer"}
          />
          <Detail label="Buyer email" value={payment.buyer.email || "—"} />
          <Detail label="Payment gateway" value={payment.gateway.toUpperCase()} />
          <Detail
            label="Amount"
            value={`${formatBDT(payment.amount)} (${payment.currency})`}
          />
          <Detail
            label="Validation date"
            value={formatDateTime(payment.validatedAt)}
          />
          <Detail
            label="Payment created"
            value={formatDateTime(payment.createdAt)}
          />
        </dl>

        <div className="mt-6 rounded-2xl border border-border/80 bg-secondary/30 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 font-display text-base font-semibold tracking-[-0.02em] text-card-foreground">
              <ShieldCheck className="size-4 text-violet" aria-hidden="true" />
              Gateway validation details
            </h3>
            <StatusBadge status={payment.status} />
          </div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Sanitized SSLCOMMERZ validation metadata only. Raw gateway payloads,
            card data, and store credentials are never stored or exposed.
          </p>

          <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Detail
              label="Gateway validation ID"
              value={payment.gatewayValidationId ?? "—"}
              mono
            />
            <Detail
              label="Gateway status"
              value={payment.gatewayMeta?.gatewayStatus ?? "—"}
            />
            <Detail
              label="Bank transaction ID"
              value={payment.gatewayMeta?.bankTransactionId ?? "—"}
              mono
            />
            <Detail
              label="Validation date"
              value={formatDateTime(payment.validatedAt)}
            />
            <Detail
              label="Payment gateway"
              value={payment.gateway.toUpperCase()}
            />
            <Detail
              label="Last updated"
              value={formatDateTime(payment.updatedAt)}
            />
          </dl>

          <h4 className="mt-5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Payment attempts ({payment.attempts.length})
          </h4>
          {payment.attempts.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              No payment attempts are recorded for this payment.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {payment.attempts.map((attempt) => (
                <article
                  key={attempt.gatewayTransactionId}
                  className="rounded-2xl border border-border/80 bg-card p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-card-foreground">
                      Attempt #{attempt.attemptNumber}
                    </p>
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                        attemptStatusStyles[attempt.status]
                      )}
                    >
                      {labelFor(attempt.status)}
                    </span>
                  </div>
                  <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <Detail
                      label="Gateway transaction ID"
                      value={attempt.gatewayTransactionId}
                      mono
                    />
                    <Detail
                      label="Amount"
                      value={`${formatBDT(attempt.amount)} (${attempt.currency})`}
                    />
                    <Detail
                      label="Gateway status"
                      value={attempt.gatewayStatus ?? "—"}
                    />
                    <Detail
                      label="Validation ID"
                      value={attempt.gatewayValidationId ?? "—"}
                      mono
                    />
                    <Detail
                      label="Initiated at"
                      value={formatDateTime(attempt.initiatedAt)}
                    />
                    <Detail
                      label="Completed at"
                      value={formatDateTime(attempt.completedAt)}
                    />
                  </dl>
                </article>
              ))}
            </div>
          )}
        </div>

        <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
          <ShieldCheck
            className="mt-0.5 size-4 shrink-0 text-violet"
            aria-hidden="true"
          />
          Payment status changes only through server-side gateway verification
          or fail/cancel handling. This view is read-only; Admins cannot
          manually change payment status.
        </p>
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
