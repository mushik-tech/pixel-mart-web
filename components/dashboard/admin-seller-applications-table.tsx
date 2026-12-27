"use client"

import { useCallback, useEffect, useState } from "react"
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  Store,
  X,
  XCircle,
} from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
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
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { apiFetch } from "@/lib/api/client"
import { cn } from "@/lib/utils"
import { validateRejectionReason } from "@/lib/validations/seller-application"
import type {
  AdminSellerApplication,
  AdminSellerApplicationEnvelope,
  AdminSellerApplicationsData,
  SellerApplicationStatus,
} from "@/types/seller-applications"

const statusFilterOptions = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
]

const statusClass: Record<SellerApplicationStatus, string> = {
  pending: "bg-amber-500/10 text-amber-800 dark:text-amber-200",
  approved: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  rejected: "bg-destructive/10 text-destructive",
}

function formatDate(value: string | null) {
  if (!value) return "—"

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value))
}

function statusLabel(value: SellerApplicationStatus) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback
}

function StatusBadge({ status }: { status: SellerApplicationStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        statusClass[status]
      )}
    >
      {status === "pending" ? (
        <Clock3 className="size-3.5" aria-hidden="true" />
      ) : status === "approved" ? (
        <Check className="size-3.5" aria-hidden="true" />
      ) : (
        <XCircle className="size-3.5" aria-hidden="true" />
      )}
      {statusLabel(status)}
    </span>
  )
}

export function AdminSellerApplicationsTable() {
  const [applications, setApplications] = useState<AdminSellerApplication[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [selectedApplication, setSelectedApplication] =
    useState<AdminSellerApplication | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [pendingAction, setPendingAction] = useState<string | null>(null)
  const [approveTarget, setApproveTarget] =
    useState<AdminSellerApplication | null>(null)
  const [rejectTarget, setRejectTarget] =
    useState<AdminSellerApplication | null>(null)
  const [rejectReason, setRejectReason] = useState("")
  const [rejectError, setRejectError] = useState<string | null>(null)

  const loadApplications = useCallback(async () => {
    const query = new URLSearchParams({ page: String(page) })
    if (search.trim()) query.set("search", search.trim())
    if (statusFilter) query.set("status", statusFilter)

    setLoading(true)
    setLoadError(null)

    try {
      const response = await apiFetch<{
        success: true
        data: AdminSellerApplicationsData
      }>(`/api/admin/seller-applications?${query.toString()}`)
      setApplications(response.data.applications)
      setTotal(response.data.total)
      setPageSize(response.data.pageSize)
    } catch (error) {
      const message = getErrorMessage(error, "Please try again.")
      setLoadError(message)
      toast.add({
        type: "error",
        title: "Unable to load seller applications",
        description: message,
      })
    } finally {
      setLoading(false)
    }
  }, [page, search, statusFilter])

  useEffect(() => {
    // Fetching admin application data is the external synchronization.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadApplications()
  }, [loadApplications])

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  async function viewDetails(applicationId: string) {
    setDetailsLoading(true)
    setSelectedApplication(null)

    try {
      const response = await apiFetch<{
        success: true
        data: AdminSellerApplicationEnvelope
      }>(`/api/admin/seller-applications/${applicationId}`)
      setSelectedApplication(response.data.application)
    } catch (error) {
      toast.add({
        type: "error",
        title: "Unable to load application details",
        description: getErrorMessage(error, "Please try again."),
      })
    } finally {
      setDetailsLoading(false)
    }
  }

  async function approveApplication() {
    if (!approveTarget) return

    setPendingAction("approve")
    try {
      const response = await apiFetch<{
        success: true
        data: AdminSellerApplicationEnvelope
      }>(`/api/admin/seller-applications/${approveTarget.id}/approve`, {
        method: "PATCH",
        body: {},
      })
      setSelectedApplication(response.data.application)
      setApproveTarget(null)
      toast.add({
        type: "success",
        title: "Application approved",
        description:
          "The applicant's role is now Seller and Seller Dashboard access is enabled.",
      })
      await loadApplications()
    } catch (error) {
      toast.add({
        type: "error",
        title: "Unable to approve application",
        description: getErrorMessage(error, "Please try again."),
      })
    } finally {
      setPendingAction(null)
    }
  }

  function openRejectDialog(application: AdminSellerApplication) {
    setRejectTarget(application)
    setRejectReason("")
    setRejectError(null)
  }

  async function rejectApplication() {
    if (!rejectTarget) return

    const reasonError = validateRejectionReason(rejectReason)
    setRejectError(reasonError)

    if (reasonError) {
      return
    }

    setPendingAction("reject")
    try {
      const response = await apiFetch<{
        success: true
        data: AdminSellerApplicationEnvelope
      }>(`/api/admin/seller-applications/${rejectTarget.id}/reject`, {
        method: "PATCH",
        body: { reason: rejectReason.trim() },
      })
      setSelectedApplication(response.data.application)
      setRejectTarget(null)
      setRejectReason("")
      setRejectError(null)
      toast.add({
        type: "success",
        title: "Application rejected",
        description:
          "The rejection reason is saved and shown to the applicant.",
      })
      await loadApplications()
    } catch (error) {
      toast.add({
        type: "error",
        title: "Unable to reject application",
        description: getErrorMessage(error, "Please try again."),
      })
    } finally {
      setPendingAction(null)
    }
  }

  const busy = pendingAction !== null

  return (
    <section
      aria-labelledby="admin-seller-applications-title"
      className="space-y-6"
    >
      <div>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-violet">
          Administration
        </p>
        <h1
          id="admin-seller-applications-title"
          className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl"
        >
          Seller applications
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Review Buyers who applied to become Sellers. Approving an application
          changes the applicant&apos;s role to Seller; rejecting requires a
          reason that is shown to the applicant.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">
            Search by store name, applicant name, or email
          </span>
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
            placeholder="Search store, applicant name, or email"
            className="h-10 rounded-xl pl-9"
          />
        </label>
        <div className="sm:w-44">
          <span className="sr-only">Filter by application status</span>
          <Select
            items={statusFilterOptions}
            value={statusFilter || "all"}
            onValueChange={(value) => {
              setStatusFilter(value === "all" ? "" : String(value ?? ""))
              setPage(1)
            }}
          >
            <SelectTrigger aria-label="Filter by application status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/80 bg-card">
        <div className="flex items-center justify-between border-b border-border/70 px-4 py-3 sm:px-5">
          <p className="text-sm font-semibold text-foreground">
            Applications{" "}
            <span className="text-muted-foreground">({total})</span>
          </p>
          {loading ? (
            <Loader2
              className="size-4 animate-spin text-muted-foreground"
              aria-label="Loading seller applications"
            />
          ) : null}
        </div>

        {loadError && applications.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
            <p className="text-sm text-muted-foreground">{loadError}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void loadApplications()}
            >
              <RefreshCw aria-hidden="true" />
              Retry
            </Button>
          </div>
        ) : (
          <>
            <Table className="min-w-[920px] text-left">
              <TableHeader className="bg-secondary/45 text-xs tracking-wide text-muted-foreground uppercase">
                <TableRow>
                  <TableHead scope="col" className="px-5 py-3 font-semibold">
                    Store
                  </TableHead>
                  <TableHead scope="col" className="px-5 py-3 font-semibold">
                    Applicant
                  </TableHead>
                  <TableHead scope="col" className="px-5 py-3 font-semibold">
                    Status
                  </TableHead>
                  <TableHead scope="col" className="px-5 py-3 font-semibold">
                    Submitted
                  </TableHead>
                  <TableHead scope="col" className="px-5 py-3 font-semibold">
                    Reviewed
                  </TableHead>
                  <TableHead scope="col" className="px-5 py-3 font-semibold">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-border/70">
                {applications.map((application) => (
                  <TableRow key={application.id} className="align-middle">
                    <TableCell className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-violet/10 text-violet">
                          <Store className="size-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 max-w-64">
                          <p className="truncate font-medium text-foreground">
                            {application.storeName}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                            {application.storeDescription}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-5 py-4">
                      <p className="max-w-48 truncate font-medium text-foreground">
                        {application.applicant?.name || "Deleted user"}
                      </p>
                      <p className="mt-0.5 max-w-48 truncate text-xs text-muted-foreground">
                        {application.applicant?.email || "—"}
                      </p>
                    </TableCell>
                    <TableCell className="px-5 py-4">
                      <StatusBadge status={application.status} />
                    </TableCell>
                    <TableCell className="px-5 py-4 whitespace-nowrap text-muted-foreground">
                      {formatDate(application.submittedAt)}
                    </TableCell>
                    <TableCell className="px-5 py-4 whitespace-nowrap text-muted-foreground">
                      {formatDate(application.reviewedAt)}
                    </TableCell>
                    <TableCell className="px-5 py-4">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={detailsLoading || busy}
                        onClick={() => void viewDetails(application.id)}
                      >
                        <Eye aria-hidden="true" />
                        {application.status === "pending" ? "Review" : "View"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {!loading && applications.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="px-5 py-12 text-center">
                      <div className="mx-auto flex max-w-sm flex-col items-center gap-2 text-muted-foreground">
                        <Search className="size-5" aria-hidden="true" />
                        <p className="font-medium text-foreground">
                          No seller applications found
                        </p>
                        <p className="text-sm">
                          Try another search or status filter.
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
                  ? "No applications"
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
          </>
        )}
      </div>

      {detailsLoading ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-background/70"
          role="status"
        >
          <Loader2
            className="size-6 animate-spin text-violet"
            aria-label="Loading application details"
          />
        </div>
      ) : null}

      {selectedApplication ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-foreground/30 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy) {
              setSelectedApplication(null)
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="seller-application-details-title"
            className="w-full max-w-2xl rounded-2xl border border-border bg-background p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet">
                  Seller application
                </p>
                <h2
                  id="seller-application-details-title"
                  className="mt-2 font-display text-2xl font-semibold text-foreground"
                >
                  {selectedApplication.storeName}
                </h2>
                <div className="mt-2">
                  <StatusBadge status={selectedApplication.status} />
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close application details"
                disabled={busy}
                onClick={() => setSelectedApplication(null)}
              >
                <X aria-hidden="true" />
              </Button>
            </div>

            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <Detail
                label="Applicant"
                value={
                  selectedApplication.applicant
                    ? selectedApplication.applicant.name || "Unnamed user"
                    : "Deleted user"
                }
              />
              <Detail
                label="Applicant email"
                value={selectedApplication.applicant?.email ?? "—"}
              />
              <Detail
                label="Contact email"
                value={selectedApplication.contactEmail ?? "—"}
              />
              <Detail
                label="Contact phone"
                value={selectedApplication.contactPhone ?? "—"}
              />
              <Detail
                label="Submitted"
                value={formatDate(selectedApplication.submittedAt)}
              />
              <Detail
                label="Reviewed"
                value={formatDate(selectedApplication.reviewedAt)}
              />
              <Detail
                label="Reviewed by"
                value={
                  selectedApplication.reviewedBy
                    ? selectedApplication.reviewedBy.name ||
                      selectedApplication.reviewedBy.email
                    : "—"
                }
              />
              <div className="sm:col-span-2">
                <Detail
                  label="Store description"
                  value={selectedApplication.storeDescription}
                />
              </div>
              {selectedApplication.decisionReason ? (
                <div className="sm:col-span-2">
                  <Detail
                    label={
                      selectedApplication.status === "rejected"
                        ? "Rejection reason"
                        : "Decision note"
                    }
                    value={selectedApplication.decisionReason}
                  />
                </div>
              ) : null}
            </dl>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => setSelectedApplication(null)}
              >
                Close
              </Button>
              {selectedApplication.status === "pending" ? (
                <>
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={busy}
                    onClick={() => openRejectDialog(selectedApplication)}
                  >
                    <XCircle aria-hidden="true" />
                    Reject application
                  </Button>
                  <Button
                    type="button"
                    disabled={busy}
                    onClick={() => setApproveTarget(selectedApplication)}
                  >
                    <Check aria-hidden="true" />
                    Approve application
                  </Button>
                </>
              ) : null}
            </div>
          </section>
        </div>
      ) : null}

      {rejectTarget ? (
        <div
          className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-foreground/30 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy) {
              setRejectTarget(null)
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-application-title"
            className="w-full max-w-md rounded-2xl border border-border bg-background p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet">
                  Seller application
                </p>
                <h2
                  id="reject-application-title"
                  className="mt-2 font-display text-2xl font-semibold text-foreground"
                >
                  Reject application
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Tell {rejectTarget.applicant?.name || "the applicant"} why{" "}
                  <span className="font-medium text-foreground">
                    {rejectTarget.storeName}
                  </span>{" "}
                  was not approved. This reason is saved and shown to them.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close reject application dialog"
                disabled={busy}
                onClick={() => setRejectTarget(null)}
              >
                <X aria-hidden="true" />
              </Button>
            </div>

            <Field className="mt-5" data-invalid={Boolean(rejectError)}>
              <FieldLabel htmlFor="reject-reason">
                Rejection reason
              </FieldLabel>
              <Textarea
                id="reject-reason"
                value={rejectReason}
                onChange={(event) => {
                  setRejectReason(event.target.value)
                  setRejectError(null)
                }}
                placeholder="Explain what needs to be corrected before reapplying."
                maxLength={500}
                rows={4}
                aria-invalid={Boolean(rejectError)}
                className="min-h-28"
                required
              />
              {rejectError ? (
                <FieldError>{rejectError}</FieldError>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Required, up to 500 characters.
                </p>
              )}
            </Field>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => setRejectTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={busy}
                onClick={() => void rejectApplication()}
              >
                {pendingAction === "reject" ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <XCircle aria-hidden="true" />
                )}
                Reject application
              </Button>
            </div>
          </section>
        </div>
      ) : null}

      <AlertDialog
        open={Boolean(approveTarget)}
        onOpenChange={(open) => {
          if (!open && !busy) setApproveTarget(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Approve seller application</AlertDialogTitle>
            <AlertDialogDescription>
              Approve {approveTarget?.storeName} by{" "}
              {approveTarget?.applicant?.name || approveTarget?.applicant?.email}
              ? Their role changes from Buyer to Seller immediately, and they
              gain Seller Dashboard access.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              onClick={() => void approveApplication()}
            >
              {pendingAction === "approve" ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Check aria-hidden="true" />
              )}
              Approve application
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-border/70 bg-card p-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium break-words whitespace-pre-line text-foreground">
        {value}
      </dd>
    </div>
  )
}
