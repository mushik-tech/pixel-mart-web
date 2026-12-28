"use client"

import { useCallback, useEffect, useState } from "react"
import {
  AlertTriangle,
  Loader2,
  Percent,
  RefreshCw,
  ShoppingBag,
  Wallet,
} from "lucide-react"

import { SalesLinesTable } from "@/components/dashboard/seller-sales-table"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { apiFetch } from "@/lib/api/client"
import { formatBDT } from "@/lib/format"
import { cn } from "@/lib/utils"
import type {
  SellerEarningsSummary,
  SellerEarningsEnvelope,
  SellerSaleLine,
} from "@/types/seller-finance"

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback
}

export function SellerEarningsView() {
  const [summary, setSummary] = useState<SellerEarningsSummary | null>(null)
  const [history, setHistory] = useState<SellerSaleLine[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const loadEarnings = useCallback(async () => {
    setLoading(true)
    setLoadError(null)

    try {
      const response = await apiFetch<SellerEarningsEnvelope>(
        "/api/seller/earnings"
      )
      setSummary(response.data.summary)
      setHistory(response.data.history)
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Unable to load your earnings. Please try again."
      )
      setLoadError(message)
      toast.add({
        type: "error",
        title: "Unable to load earnings",
        description: message,
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Fetching the seller's earnings is the external synchronization.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadEarnings()
  }, [loadEarnings])

  const cards = [
    {
      label: "Total gross sales",
      value: summary?.grossSales,
      hint: "Actual discounted amounts paid for your items.",
      icon: ShoppingBag,
      iconClass: "bg-violet/10 text-violet",
    },
    {
      label: "Platform commission (10%)",
      value: summary?.platformCommission,
      hint: "Deducted from each successful item sale.",
      icon: Percent,
      iconClass: "bg-amber-500/10 text-amber-800 dark:text-amber-200",
    },
    {
      label: "Estimated net earnings (90%)",
      value: summary?.netEarnings,
      hint: "Gross sales minus platform commission.",
      icon: Wallet,
      iconClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    },
  ]

  return (
    <section aria-labelledby="seller-earnings-title" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-violet uppercase">
            Seller dashboard
          </p>
          <h1
            id="seller-earnings-title"
            className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl"
          >
            Earnings
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Gross sales, platform commission, estimated net earnings, and
            earnings history for your products, calculated from verified paid
            orders only.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => void loadEarnings()}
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
                Unable to load your earnings
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{loadError}</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadEarnings()}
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
          <div className="grid gap-4 sm:grid-cols-3">
            {cards.map((card) => {
              const Icon = card.icon

              return (
                <article
                  key={card.label}
                  className="rounded-2xl border border-border/80 bg-card p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                      {card.label}
                    </h2>
                    <span
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-full",
                        card.iconClass
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-4 font-display text-2xl font-bold tracking-[-0.03em] text-card-foreground">
                    {card.value === undefined ? "—" : formatBDT(card.value)}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {card.hint}
                  </p>
                </article>
              )
            })}
          </div>

          <div className="overflow-hidden rounded-2xl border border-border/80 bg-card">
            <div className="flex items-center justify-between gap-4 border-b border-border/70 px-4 py-3 sm:px-5">
              <p className="text-sm font-semibold text-foreground">
                Earnings history{" "}
                <span className="text-muted-foreground">({history.length})</span>
              </p>
              {loading ? (
                <Loader2
                  className="size-4 animate-spin text-muted-foreground"
                  aria-label="Loading earnings"
                />
              ) : null}
            </div>

            <SalesLinesTable
              sales={history}
              loading={loading}
              emptyTitle="No earnings history yet"
              emptyDescription="Verified paid sales of your products will appear here with their gross amount, commission, and net earnings."
            />
          </div>

          <div className="flex flex-col gap-1 text-xs leading-5 text-muted-foreground">
            <p>
              Earnings are estimated from the actual discounted amount paid for
              each successfully paid item: 10% platform commission and 90% net
              earnings. Pending, failed, and cancelled orders never count.
            </p>
            <p>
              Automated bank payouts are not provided; this page reports
              calculated earnings only.
            </p>
          </div>
        </>
      )}
    </section>
  )
}
