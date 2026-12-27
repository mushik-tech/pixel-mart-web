"use client"

import { useCallback, useEffect, useState } from "react"
import {
  AlertTriangle,
  Archive,
  Check,
  ChevronDown,
  Ellipsis,
  Eye,
  Loader2,
  Package,
  RefreshCw,
  Trash2,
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
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import { env } from "@/config/env"
import { apiFetch } from "@/lib/api/client"
import { formatBDT, formatSalesCount, formatShortDate } from "@/lib/format"
import { formatFileSize } from "@/lib/validations/product"
import { cn } from "@/lib/utils"
import type {
  AdminProduct,
  AdminProductListResponse,
  AdminProductResponse,
} from "@/types/admin-products"
import type { ProductStatus } from "@/types/products"

const statusStyles: Record<ProductStatus, string> = {
  pending: "bg-amber-500/10 text-amber-800 dark:text-amber-200",
  approved: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  rejected: "bg-destructive/10 text-destructive",
  suspended: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
  removed: "bg-destructive/10 text-destructive",
  archived: "bg-secondary text-muted-foreground",
}

function labelFor(status: ProductStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

function getImageUrl(url: string) {
  return url.startsWith("http") ? url : `${env.apiBaseUrl}${url}`
}

function formatDateTime(value: string | null) {
  if (!value) return "—"

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value))
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback
}

export function AdminProductsTable() {
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<AdminProduct | null>(
    null
  )
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [archiveTarget, setArchiveTarget] = useState<AdminProduct | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null)
  const [rejectTarget, setRejectTarget] = useState<AdminProduct | null>(null)
  const [rejectReason, setRejectReason] = useState("")
  const [rejectError, setRejectError] = useState<string | null>(null)

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setLoadError(null)

    try {
      const response = await apiFetch<{
        success: true
        data: AdminProductListResponse
      }>("/api/admin/products")
      setProducts(response.data.products)
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Unable to load products. Please try again."
      )
      setLoadError(message)
      toast.add({
        type: "error",
        title: "Unable to load products",
        description: message,
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Fetching all products for Admin moderation is the external synchronization.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadProducts()
  }, [loadProducts])

  async function viewDetails(productId: string) {
    setDetailsLoading(true)
    setSelectedProduct(null)

    try {
      const response = await apiFetch<{
        success: true
        data: AdminProductResponse
      }>(`/api/admin/products/${productId}`)
      setSelectedProduct(response.data.product)
    } catch (error) {
      toast.add({
        type: "error",
        title: "Unable to load product details",
        description: getErrorMessage(error, "Please try again."),
      })
    } finally {
      setDetailsLoading(false)
    }
  }

  async function approveProduct(product: AdminProduct) {
    setPendingId(product.id)

    try {
      await apiFetch<{ success: true; data: AdminProductResponse }>(
        `/api/admin/products/${product.id}/approve`,
        { method: "PATCH" }
      )
      toast.add({
        type: "success",
        title: "Product approved",
        description: `${product.name} is now Approved and visible in public discovery.`,
      })
      await loadProducts()
    } catch (error) {
      toast.add({
        type: "error",
        title: "Unable to approve product",
        description: getErrorMessage(error, "Please try again."),
      })
    } finally {
      setPendingId(null)
    }
  }

  function openRejectDialog(product: AdminProduct) {
    setRejectTarget(product)
    setRejectReason("")
    setRejectError(null)
  }

  function closeRejectDialog() {
    if (pendingId) return
    setRejectTarget(null)
    setRejectReason("")
    setRejectError(null)
  }

  async function rejectProduct() {
    if (!rejectTarget) return

    const reason = rejectReason.trim()
    if (!reason) {
      setRejectError("Rejection reason is required.")
      return
    }
    if (reason.length > 500) {
      setRejectError("Rejection reason must be 500 characters or fewer.")
      return
    }

    const target = rejectTarget
    setPendingId(target.id)

    try {
      await apiFetch<{ success: true; data: AdminProductResponse }>(
        `/api/admin/products/${target.id}/reject`,
        { method: "PATCH", body: { reason } }
      )
      toast.add({
        type: "success",
        title: "Product rejected",
        description: `${target.name} was rejected. The reason is shown to the Seller in My Products.`,
      })
      setRejectTarget(null)
      setRejectReason("")
      setRejectError(null)
      await loadProducts()
    } catch (error) {
      toast.add({
        type: "error",
        title: "Unable to reject product",
        description: getErrorMessage(error, "Please try again."),
      })
    } finally {
      setPendingId(null)
    }
  }

  async function archiveProduct() {
    if (!archiveTarget) return

    const target = archiveTarget
    setPendingId(target.id)

    try {
      await apiFetch<{ success: true; data: AdminProductResponse }>(
        `/api/admin/products/${target.id}/archive`,
        { method: "PATCH" }
      )
      toast.add({
        type: "success",
        title: "Product archived",
        description: `${target.name} is hidden from public discovery and purchase. Its records are preserved.`,
      })
      setArchiveTarget(null)
      await loadProducts()
    } catch (error) {
      toast.add({
        type: "error",
        title: "Unable to archive product",
        description: getErrorMessage(error, "Please try again."),
      })
    } finally {
      setPendingId(null)
    }
  }

  async function deleteProduct() {
    if (!deleteTarget) return

    const target = deleteTarget
    setPendingId(target.id)

    try {
      await apiFetch(`/api/admin/products/${target.id}`, {
        method: "DELETE",
      })
      toast.add({
        type: "success",
        title: "Product deleted permanently",
        description: `${target.name} and its stored files were permanently deleted.`,
      })
      setDeleteTarget(null)
      await loadProducts()
    } catch (error) {
      toast.add({
        type: "error",
        title: "Unable to delete product",
        description: getErrorMessage(error, "Please try again."),
      })
    } finally {
      setPendingId(null)
    }
  }

  return (
    <section aria-labelledby="admin-products-title" className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-widest text-violet uppercase">
          Administration
        </p>
        <h1
          id="admin-products-title"
          className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
        >
          Product management
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Review every Pending, Approved, Rejected, and Archived listing.
          Approve or reject pending submissions, archive listings to preserve
          purchase and financial records, or permanently delete products with no
          sales or financial history.
        </p>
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
                Unable to load products
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{loadError}</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadProducts()}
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
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3 sm:px-5">
            <p className="text-sm font-semibold text-foreground">
              All products{" "}
              <span className="text-muted-foreground">({products.length})</span>
            </p>
            {loading ? (
              <Loader2
                className="size-4 animate-spin text-muted-foreground"
                aria-label="Loading products"
              />
            ) : null}
          </div>

          <Table className="w-full min-w-4xl text-left">
            <TableHeader className="bg-secondary/45 text-xs tracking-wide text-muted-foreground uppercase">
              <TableRow>
                <TableHead scope="col" className="px-3 py-3 font-semibold">
                  Product Name
                </TableHead>
                <TableHead scope="col" className="px-3 py-3 font-semibold">
                  Seller
                </TableHead>
                <TableHead scope="col" className="px-3 py-3 font-semibold">
                  Category
                </TableHead>
                <TableHead scope="col" className="px-3 py-3 font-semibold">
                  Price
                </TableHead>
                <TableHead scope="col" className="px-3 py-3 font-semibold">
                  Status
                </TableHead>
                <TableHead
                  scope="col"
                  className="px-3 py-3 font-semibold whitespace-normal"
                >
                  Submission Date
                </TableHead>
                <TableHead scope="col" className="px-3 py-3 font-semibold">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-border">
              {products.map((product) => {
                const busy = pendingId === product.id
                const isPending = product.status === "pending"
                const isArchived = product.status === "archived"

                return (
                  <TableRow key={product.id} className="align-middle">
                    <TableCell className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          role="img"
                          aria-label={`Thumbnail for ${product.name}`}
                          className="h-10 w-14 shrink-0 rounded-lg bg-secondary bg-cover bg-center"
                          style={{
                            backgroundImage: `url(${getImageUrl(product.thumbnailUrl)})`,
                          }}
                        />
                        <div className="min-w-0">
                          <p className="max-w-40 text-sm leading-5 font-semibold whitespace-normal text-foreground">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {product.fileType}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-4">
                      <p className="max-w-40 text-sm font-medium wrap-break-word text-foreground">
                        {product.sellerName}
                      </p>
                      {product.sellerEmail ? (
                        <p className="mt-0.5 max-w-40 text-xs break-all text-muted-foreground">
                          {product.sellerEmail}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className="px-3 py-4 text-muted-foreground">
                      {product.categoryName ?? "—"}
                    </TableCell>
                    <TableCell className="px-3 py-4 whitespace-nowrap">
                      <p className="font-semibold text-foreground">
                        {formatBDT(product.effectivePrice)}
                      </p>
                      {product.discountPrice !== null ? (
                        <p className="mt-0.5 text-xs text-muted-foreground line-through">
                          {formatBDT(product.regularPrice)}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className="px-3 py-4">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                          statusStyles[product.status]
                        )}
                      >
                        {labelFor(product.status)}
                      </span>
                      {product.status === "rejected" &&
                      product.rejectionReason ? (
                        <p className="mt-1.5 max-w-40 text-xs leading-4 wrap-break-word whitespace-normal text-destructive">
                          Reason: {product.rejectionReason}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className="px-3 py-4 whitespace-nowrap text-muted-foreground">
                      {formatShortDate(
                        product.submittedAt ?? product.createdAt
                      )}
                    </TableCell>
                    <TableCell className="px-3 py-4">
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          aria-label={`View details for ${product.name}`}
                          title="View product details"
                          disabled={busy}
                          onClick={() => void viewDetails(product.id)}
                        >
                          <Eye aria-hidden="true" />
                          View
                        </Button>

                        <DropdownMenu>
                          <DropdownMenuTrigger
                            className={cn(
                              buttonVariants({
                                variant: "outline",
                                size: "xs",
                              })
                            )}
                            aria-label={`Moderate ${product.name}`}
                            title={
                              isPending
                                ? "Approve or reject this pending product"
                                : "Only pending products can be approved or rejected"
                            }
                            disabled={busy || !isPending}
                          >
                            Moderate
                            <ChevronDown
                              className="text-muted-foreground"
                              aria-hidden="true"
                            />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start">
                            <DropdownMenuItem
                              aria-label={`Approve ${product.name}`}
                              onClick={() => void approveProduct(product)}
                            >
                              <Check aria-hidden="true" />
                              Approve
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              aria-label={`Reject ${product.name}`}
                              onClick={() => openRejectDialog(product)}
                            >
                              <XCircle aria-hidden="true" />
                              Reject
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>

                        <DropdownMenu>
                          <DropdownMenuTrigger
                            className={cn(
                              buttonVariants({
                                variant: "outline",
                                size: "icon-xs",
                              })
                            )}
                            aria-label={`More actions for ${product.name}`}
                            title="More actions"
                            disabled={busy}
                          >
                            <Ellipsis aria-hidden="true" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              disabled={isArchived}
                              aria-label={
                                isArchived
                                  ? `Archived ${product.name}`
                                  : `Archive ${product.name}`
                              }
                              onClick={() => setArchiveTarget(product)}
                            >
                              <Archive aria-hidden="true" />
                              {isArchived ? "Archived" : "Archive"}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              variant="destructive"
                              aria-label={`Delete ${product.name}`}
                              onClick={() => setDeleteTarget(product)}
                            >
                              <Trash2 aria-hidden="true" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}

              {loading && products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="px-3 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                      <Loader2
                        className="size-4 animate-spin text-violet"
                        aria-hidden="true"
                      />
                      Loading products...
                    </div>
                  </TableCell>
                </TableRow>
              ) : null}

              {!loading && products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="px-3 py-14 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-2 text-muted-foreground">
                      <Package className="size-6" aria-hidden="true" />
                      <p className="font-medium text-foreground">
                        No products found
                      </p>
                      <p className="text-sm leading-6">
                        Products submitted by Sellers will appear here for
                        moderation.
                      </p>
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
            aria-label="Loading product details"
          />
        </div>
      ) : null}

      {selectedProduct ? (
        <AdminProductDetailsDialog
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      ) : null}

      {rejectTarget ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-foreground/30 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeRejectDialog()
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-reject-title"
            className="w-full max-w-lg rounded-2xl border border-border bg-background p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-widest text-violet uppercase">
                  Product moderation
                </p>
                <h2
                  id="admin-reject-title"
                  className="mt-2 font-display text-2xl font-semibold text-foreground"
                >
                  Reject product
                </h2>
                <p className="mt-2 text-sm  wrap-break-word text-muted-foreground">
                  Rejecting {rejectTarget.name}. The Seller will see the reason
                  in My Products.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close reject dialog"
                disabled={Boolean(pendingId)}
                onClick={closeRejectDialog}
              >
                <X aria-hidden="true" />
              </Button>
            </div>

            <div className="mt-5 space-y-2">
              <label
                htmlFor="admin-reject-reason"
                className="text-sm font-medium text-foreground"
              >
                Rejection reason
              </label>
              <Textarea
                id="admin-reject-reason"
                value={rejectReason}
                onChange={(event) => {
                  setRejectReason(event.target.value)
                  if (rejectError) setRejectError(null)
                }}
                rows={4}
                maxLength={500}
                placeholder="Explain what needs to change before this product can be approved."
                aria-invalid={Boolean(rejectError)}
                aria-describedby={
                  rejectError ? "admin-reject-error" : "admin-reject-help"
                }
                disabled={Boolean(pendingId)}
              />
              {rejectError ? (
                <p
                  id="admin-reject-error"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {rejectError}
                </p>
              ) : (
                <p
                  id="admin-reject-help"
                  className="text-xs text-muted-foreground"
                >
                  Required. The Seller will see this reason in My Products.
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={Boolean(pendingId)}
                onClick={closeRejectDialog}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={Boolean(pendingId)}
                onClick={() => void rejectProduct()}
              >
                {pendingId ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <XCircle aria-hidden="true" />
                )}
                Reject product
              </Button>
            </div>
          </section>
        </div>
      ) : null}

      <AlertDialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => {
          if (!open && !pendingId) setArchiveTarget(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive product?</AlertDialogTitle>
            <AlertDialogDescription>
              {archiveTarget
                ? `${archiveTarget.name} will be archived and hidden from public discovery and purchase. The product record, purchase history, and financial records are preserved.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(pendingId)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={Boolean(pendingId)}
              onClick={() => void archiveProduct()}
            >
              {pendingId ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : null}
              Archive product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !pendingId) setDeleteTarget(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Permanently delete product?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget
                ? `${deleteTarget.name} will be permanently deleted with its stored files. This is only allowed when no orders, payments, purchases, or financial records reference the product. Otherwise archive it to preserve those records.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(pendingId)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={Boolean(pendingId)}
              onClick={() => void deleteProduct()}
            >
              {pendingId ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 aria-hidden="true" />
              )}
              Delete product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}

function AdminProductDetailsDialog({
  product,
  onClose,
}: {
  product: AdminProduct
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
        aria-labelledby="admin-product-details-title"
        className="max-h-full w-full max-w-3xl overflow-y-auto rounded-2xl border border-border bg-background p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-widest text-violet uppercase">
              Product details
            </p>
            <h2
              id="admin-product-details-title"
              className="mt-2 font-display text-2xl font-semibold  wrap-break-word text-foreground"
            >
              {product.name}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                  statusStyles[product.status]
                )}
              >
                {labelFor(product.status)}
              </span>
              <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                {product.fileType}
              </span>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close product details"
            onClick={onClose}
          >
            <X aria-hidden="true" />
          </Button>
        </div>

        {product.status === "rejected" && product.rejectionReason ? (
          <div className="mt-5 flex gap-2 rounded-xl border border-destructive/25 bg-destructive/5 p-3 text-sm leading-6 text-destructive">
            <AlertTriangle
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <p>
              <span className="font-semibold">Rejection reason:</span>{" "}
              {product.rejectionReason}
            </p>
          </div>
        ) : null}

        {product.status === "archived" ? (
          <div className="mt-5 flex gap-2 rounded-xl border border-border bg-secondary/40 p-3 text-sm leading-6 text-muted-foreground">
            <Archive className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>
              This product is archived. Its record and financial history are
              preserved.
            </p>
          </div>
        ) : null}

        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div
            role="img"
            aria-label={`Thumbnail for ${product.name}`}
            className="aspect-video w-full rounded-xl border border-border bg-secondary bg-cover bg-center"
            style={{
              backgroundImage: `url(${getImageUrl(product.thumbnailUrl)})`,
            }}
          />
          <dl className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
            <Detail
              label="Seller"
              value={
                product.sellerEmail
                  ? `${product.sellerName} (${product.sellerEmail})`
                  : product.sellerName
              }
            />
            <Detail
              label="Category"
              value={product.categoryName ?? "Uncategorized"}
            />
            <Detail
              label="Price"
              value={
                product.discountPrice !== null
                  ? `${formatBDT(product.effectivePrice)} (regular ${formatBDT(product.regularPrice)})`
                  : formatBDT(product.regularPrice)
              }
            />
            <Detail
              label="Submission date"
              value={formatDateTime(product.submittedAt ?? product.createdAt)}
            />
            <Detail
              label="Sales"
              value={formatSalesCount(product.salesCount)}
            />
            <Detail
              label="Rating"
              value={`${product.ratingSummary.average.toFixed(1)} (${product.ratingSummary.count} reviews)`}
            />
            <Detail
              label="Digital file"
              value={`${product.fileName ?? "Product file"} · ${product.fileType}`}
            />
            <Detail
              label="File size"
              value={formatFileSize(product.fileSizeBytes)}
            />
            <Detail
              label="Created date"
              value={formatDateTime(product.createdAt)}
            />
            <Detail
              label="Last updated"
              value={formatDateTime(product.updatedAt)}
            />
            {product.approvedAt ? (
              <Detail
                label="Last approved"
                value={formatDateTime(product.approvedAt)}
              />
            ) : null}
            {product.archivedAt ? (
              <Detail
                label="Archived on"
                value={formatDateTime(product.archivedAt)}
              />
            ) : null}
          </dl>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Short description
            </h3>
            <p className="mt-2 text-sm leading-6  wrap-break-word whitespace-pre-line text-foreground">
              {product.shortDescription}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Full description
            </h3>
            <p className="mt-2 text-sm leading-6  wrap-break-word whitespace-pre-line text-foreground">
              {product.fullDescription}
            </p>
          </div>
        </div>

        {product.tags.length > 0 ? (
          <div className="mt-6">
            <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Tags
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {product.previewImageUrls.length > 0 ? (
          <div className="mt-6">
            <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Preview images
            </h3>
            <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {product.previewImageUrls.map((url, index) => (
                <div
                  key={url}
                  role="img"
                  aria-label={`Preview image ${index + 1} for ${product.name}`}
                  className="aspect-video rounded-xl border border-border bg-secondary bg-cover bg-center"
                  style={{ backgroundImage: `url(${getImageUrl(url)})` }}
                />
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-card p-3">
      <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium  wrap-break-word text-foreground">
        {value}
      </dd>
    </div>
  )
}
