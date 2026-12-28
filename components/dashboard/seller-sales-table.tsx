"use client"

import { useCallback, useEffect, useState } from "react"
import {
  AlertTriangle,
  Loader2,
  Receipt,
  RefreshCw,
} from "lucide-react"

import { Button } from "@/components/ui/button"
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
import type {
  SellerSaleLine,
  SellerSalesEnvelope,
} from "@/types/seller-finance"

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

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback
}

export function SalesLinesTable({
  sales,
  loading,
  emptyTitle,
  emptyDescription,
}: {
  sales: SellerSaleLine[]
  loading: boolean
  emptyTitle: string
  emptyDescription: string
}) {
  return (
    <Table className="min-w-[1040px] text-left">
      <TableHeader className="bg-secondary/45 text-xs tracking-wide text-muted-foreground uppercase">
        <TableRow>
          <TableHead scope="col" className="px-5 py-3 font-semibold">
            Order ID
          </TableHead>
          <TableHead scope="col" className="px-5 py-3 font-semibold">
            Product
          </TableHead>
          <TableHead scope="col" className="px-5 py-3 font-semibold">
            Purchase Date
          </TableHead>
          <TableHead
            scope="col"
            className="px-5 py-3 text-right font-semibold"
          >
            Quantity
          </TableHead>
          <TableHead
            scope="col"
            className="px-5 py-3 text-right font-semibold"
          >
            Gross Sale
          </TableHead>
          <TableHead
            scope="col"
            className="px-5 py-3 text-right font-semibold"
          >
            Commission
          </TableHead>
          <TableHead
            scope="col"
            className="px-5 py-3 text-right font-semibold"
          >
            Net Earnings
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="divide-y divide-border/70">
        {sales.map((sale) => (
          <TableRow
            key={`${sale.orderNumber}-${sale.productId}`}
            className="align-top"
          >
            <TableCell className="px-5 py-4">
              <p className="font-mono text-xs font-semibold text-foreground">
                {sale.orderNumber}
              </p>
            </TableCell>
            <TableCell className="px-5 py-4">
              <p className="max-w-72 text-sm leading-5 font-medium text-foreground">
                {sale.productName}
              </p>
            </TableCell>
            <TableCell className="px-5 py-4 whitespace-nowrap text-muted-foreground">
              {formatDateTime(sale.purchaseDate)}
            </TableCell>
            <TableCell className="px-5 py-4 text-right tabular-nums text-foreground">
              {sale.quantity}
            </TableCell>
            <TableCell className="px-5 py-4 text-right font-semibold whitespace-nowrap tabular-nums text-foreground">
              {formatBDT(sale.grossSale)}
            </TableCell>
            <TableCell className="px-5 py-4 text-right whitespace-nowrap tabular-nums text-amber-800 dark:text-amber-200">
              {formatBDT(sale.commission)}
            </TableCell>
            <TableCell className="px-5 py-4 text-right font-semibold whitespace-nowrap tabular-nums text-emerald-700 dark:text-emerald-300">
              {formatBDT(sale.netEarnings)}
            </TableCell>
          </TableRow>
        ))}

        {loading && sales.length === 0 ? (
          <TableRow>
            <TableCell colSpan={7} className="px-5 py-12 text-center">
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2
                  className="size-4 animate-spin text-violet"
                  aria-hidden="true"
                />
                Loading sales...
              </div>
            </TableCell>
          </TableRow>
        ) : null}

        {!loading && sales.length === 0 ? (
          <TableRow>
            <TableCell colSpan={7} className="px-5 py-14 text-center">
              <div className="mx-auto flex max-w-sm flex-col items-center gap-2 text-muted-foreground">
                <Receipt className="size-6" aria-hidden="true" />
                <p className="font-medium text-foreground">{emptyTitle}</p>
                <p className="text-sm leading-6">{emptyDescription}</p>
              </div>
            </TableCell>
          </TableRow>
        ) : null}
      </TableBody>
    </Table>
  )
}

export function SellerSalesTable() {
  const [sales, setSales] = useState<SellerSaleLine[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const loadSales = useCallback(async () => {
    setLoading(true)
    setLoadError(null)

    try {
      const response = await apiFetch<SellerSalesEnvelope>("/api/seller/sales")
      setSales(response.data.sales)
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Unable to load your sales. Please try again."
      )
      setLoadError(message)
      toast.add({
        type: "error",
        title: "Unable to load sales",
        description: message,
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Fetching the seller's sales is the external synchronization.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSales()
  }, [loadSales])

  return (
    <section aria-labelledby="seller-sales-title" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-violet uppercase">
            Seller dashboard
          </p>
          <h1
            id="seller-sales-title"
            className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl"
          >
            Sales
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Sales of your products from successfully paid orders. Only items
            belonging to your store appear here, including your items in
            multi-seller orders.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => void loadSales()}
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
                Unable to load your sales
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{loadError}</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadSales()}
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
        <>
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-card">
            <div className="flex items-center justify-between gap-4 border-b border-border/70 px-4 py-3 sm:px-5">
              <p className="text-sm font-semibold text-foreground">
                Paid order items{" "}
                <span className="text-muted-foreground">({sales.length})</span>
              </p>
              {loading ? (
                <Loader2
                  className="size-4 animate-spin text-muted-foreground"
                  aria-label="Loading sales"
                />
              ) : null}
            </div>

            <SalesLinesTable
              sales={sales}
              loading={loading}
              emptyTitle="No sales yet"
              emptyDescription="When a buyer successfully pays for one of your products, the item will appear here with its commission and net earnings."
            />
          </div>

          <p className="text-xs leading-5 text-muted-foreground">
            Gross Sale is the actual discounted amount paid for each item.
            Platform commission is 10% of each successful item sale and Net
            Earnings is the remaining 90%. Pending, failed, and cancelled
            orders are excluded.
          </p>
        </>
      )}
    </section>
  )
}
