"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  Archive,
  Eye,
  Loader2,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Star,
  Trash2,
  X,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { env } from "@/config/env"
import { apiFetch } from "@/lib/api/client"
import { formatBDT, formatSalesCount, formatShortDate } from "@/lib/format"
import { formatFileSize } from "@/lib/validations/product"
import { cn } from "@/lib/utils"
import type {
  Product,
  ProductResponse,
  ProductStatus,
  SellerProductListResponse,
} from "@/types/products"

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

export function SellerProductsTable() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [archiveTarget, setArchiveTarget] = useState<Product | null>(null)
  const [pendingId, setPendingId] = useState<string | null>(null)

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setLoadError(null)

    try {
      const response = await apiFetch<{
        success: true
        data: SellerProductListResponse
      }>("/api/products/mine")
      setProducts(response.data.products)
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Unable to load your products. Please try again."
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
    // Fetching the seller's products is the external synchronization.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadProducts()
  }, [loadProducts])

  async function viewDetails(productId: string) {
    setDetailsLoading(true)
    setSelectedProduct(null)

    try {
      const response = await apiFetch<{
        success: true
        data: ProductResponse
      }>(`/api/products/mine/${productId}`)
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

  async function archiveProduct() {
    if (!archiveTarget) return

    const target = archiveTarget
    setPendingId(target.id)

    try {
      await apiFetch<{ success: true; data: ProductResponse }>(
        `/api/products/${target.id}`,
        { method: "DELETE" }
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

  return (
    <section aria-labelledby="seller-products-title" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-violet uppercase">
            Seller dashboard
          </p>
          <h1
            id="seller-products-title"
            className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl"
          >
            My Products
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            View, update, and archive your own product listings. Only products
            you created appear here, including Pending, Rejected, and Archived
            listings.
          </p>
        </div>
        <Link
          href="/dashboard/seller/products/add"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-11 rounded-full px-5 text-sm font-semibold"
          )}
        >
          <Plus aria-hidden="true" />
          Add Product
        </Link>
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
                Unable to load your products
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
        <div className="overflow-hidden rounded-2xl border border-border/80 bg-card">
          <div className="flex items-center justify-between gap-4 border-b border-border/70 px-4 py-3 sm:px-5">
            <p className="text-sm font-semibold text-foreground">
              Your listings{" "}
              <span className="text-muted-foreground">({products.length})</span>
            </p>
            {loading ? (
              <Loader2
                className="size-4 animate-spin text-muted-foreground"
                aria-label="Loading products"
              />
            ) : null}
          </div>

          <Table className="min-w-[1120px] text-left">
            <TableHeader className="bg-secondary/45 text-xs tracking-wide text-muted-foreground uppercase">
              <TableRow>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Product Name
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Category
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Price
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Sales
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Rating
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Status
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Created Date
                </TableHead>
                <TableHead scope="col" className="px-5 py-3 font-semibold">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-border/70">
              {products.map((product) => {
                const busy = pendingId === product.id
                const canUpdate =
                  product.status !== "suspended" && product.status !== "removed"

                return (
                  <TableRow key={product.id} className="align-middle">
                    <TableCell className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          role="img"
                          aria-label={`Thumbnail for ${product.name}`}
                          className="h-11 w-16 shrink-0 rounded-lg bg-secondary bg-cover bg-center"
                          style={{
                            backgroundImage: `url(${getImageUrl(product.thumbnailUrl)})`,
                          }}
                        />
                        <div className="min-w-0">
                          <p className="max-w-56 text-sm leading-5 font-semibold text-foreground">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {product.fileType}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-5 py-4 text-muted-foreground">
                      {product.categoryName ?? "—"}
                    </TableCell>
                    <TableCell className="px-5 py-4 whitespace-nowrap">
                      <p className="font-semibold text-foreground">
                        {formatBDT(product.effectivePrice)}
                      </p>
                      {product.discountPrice !== null ? (
                        <p className="mt-0.5 text-xs text-muted-foreground line-through">
                          {formatBDT(product.regularPrice)}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className="px-5 py-4 text-foreground">
                      {formatSalesCount(product.salesCount)}
                    </TableCell>
                    <TableCell className="px-5 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-foreground">
                        <Star
                          className="size-3.5 fill-amber-400 text-amber-400"
                          aria-hidden="true"
                        />
                        {product.ratingSummary.average.toFixed(1)}
                        <span className="text-xs text-muted-foreground">
                          ({product.ratingSummary.count})
                        </span>
                      </span>
                    </TableCell>
                    <TableCell className="px-5 py-4">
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
                        <p className="mt-1.5 max-w-56 text-xs leading-4 text-destructive">
                          Reason: {product.rejectionReason}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className="px-5 py-4 whitespace-nowrap text-muted-foreground">
                      {formatShortDate(product.createdAt)}
                    </TableCell>
                    <TableCell className="px-5 py-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-label={`View details for ${product.name}`}
                          title="View details"
                          disabled={busy}
                          onClick={() => void viewDetails(product.id)}
                        >
                          <Eye aria-hidden="true" />
                          View
                        </Button>
                        {canUpdate ? (
                          <Link
                            href={`/dashboard/seller/products/${product.id}/edit`}
                            aria-label={`Update ${product.name}`}
                            title={
                              product.status === "archived"
                                ? "Edit and relist for Admin review"
                                : "Update product"
                            }
                            className={buttonVariants({
                              variant: "outline",
                              size: "sm",
                            })}
                          >
                            <Pencil aria-hidden="true" />
                            Update
                          </Link>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            aria-label={`Update ${product.name}`}
                            title="Suspended or removed products can only be reactivated by an Admin"
                            disabled
                          >
                            <Pencil aria-hidden="true" />
                            Update
                          </Button>
                        )}
                        {product.status === "archived" ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled
                          >
                            <Archive aria-hidden="true" />
                            Archived
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            aria-label={`Delete or archive ${product.name}`}
                            title="Delete / Archive (soft archive)"
                            disabled={busy}
                            onClick={() => setArchiveTarget(product)}
                          >
                            {busy ? (
                              <Loader2
                                className="animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <Trash2 aria-hidden="true" />
                            )}
                            Delete / Archive
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}

              {loading && products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="px-5 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                      <Loader2
                        className="size-4 animate-spin text-violet"
                        aria-hidden="true"
                      />
                      Loading your products...
                    </div>
                  </TableCell>
                </TableRow>
              ) : null}

              {!loading && products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="px-5 py-14 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-2 text-muted-foreground">
                      <Package className="size-6" aria-hidden="true" />
                      <p className="font-medium text-foreground">
                        No products yet
                      </p>
                      <p className="text-sm leading-6">
                        Add your first digital product to submit it for Admin
                        review.
                      </p>
                      <Link
                        href="/dashboard/seller/products/add"
                        className={cn(
                          buttonVariants({ size: "sm" }),
                          "mt-2 rounded-full"
                        )}
                      >
                        <Plus aria-hidden="true" />
                        Add Product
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
            aria-label="Loading product details"
          />
        </div>
      ) : null}

      {selectedProduct ? (
        <ProductDetailsDialog
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      ) : null}

      <AlertDialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => {
          if (!open && !pendingId) setArchiveTarget(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete / Archive product?</AlertDialogTitle>
            <AlertDialogDescription>
              {archiveTarget
                ? `${archiveTarget.name} will be archived and hidden from public discovery and purchase. The product record, purchase history, and financial records are preserved. You can update and relist it for Admin review later.`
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
    </section>
  )
}

function ProductDetailsDialog({
  product,
  onClose,
}: {
  product: Product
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
        aria-labelledby="seller-product-details-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-border bg-background p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.14em] text-violet uppercase">
              Product details
            </p>
            <h2
              id="seller-product-details-title"
              className="mt-2 font-display text-2xl font-semibold break-words text-foreground"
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
              <span className="font-semibold">Admin rejection reason:</span>{" "}
              {product.rejectionReason}
            </p>
          </div>
        ) : null}

        {product.status === "archived" ? (
          <div className="mt-5 flex gap-2 rounded-xl border border-border/80 bg-secondary/40 p-3 text-sm leading-6 text-muted-foreground">
            <Archive className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>
              This product is archived. Update it to relist it for Admin review.
            </p>
          </div>
        ) : null}

        <div className="mt-5 grid gap-5 sm:grid-cols-[200px_minmax(0,1fr)]">
          <div
            role="img"
            aria-label={`Thumbnail for ${product.name}`}
            className="aspect-[16/10] w-full rounded-xl border border-border/70 bg-secondary bg-cover bg-center"
            style={{
              backgroundImage: `url(${getImageUrl(product.thumbnailUrl)})`,
            }}
          />
          <dl className="grid gap-3 sm:grid-cols-2">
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
            <p className="mt-2 text-sm leading-6 whitespace-pre-line text-foreground">
              {product.shortDescription}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Full description
            </h3>
            <p className="mt-2 text-sm leading-6 whitespace-pre-line text-foreground">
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
                  className="aspect-[4/3] rounded-xl border border-border/70 bg-secondary bg-cover bg-center"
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
    <div className="min-w-0 rounded-xl border border-border/70 bg-card p-3">
      <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium break-words text-foreground">
        {value}
      </dd>
    </div>
  )
}
