import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Search, SlidersHorizontal } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Explore Products",
  description:
    "Search, filter, and sort approved digital products on PixelMart.",
}

interface ExplorePageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

function firstValue(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value
  return raw?.trim() ?? ""
}

const searchableFields = [
  "Product name",
  "Description",
  "Creator",
  "Software",
  "Asset type",
  "Tags",
]

/**
 * Temporary Explore target so the homepage hero search has a real route to
 * land on with its `?search=` keyword. Matching results, filters, sorting,
 * and pagination arrive with the Explore Products build step.
 */
export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const params = await searchParams
  const keyword = firstValue(params.search)

  return (
    <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-4xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
          Product discovery
        </div>

        <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.045em] text-foreground sm:text-5xl">
          Explore{" "}
          <span className="text-violet">Products.</span>
        </h1>

        <p className="mt-4 max-w-2xl text-[0.98rem] leading-7 text-muted-foreground">
          Search, filter, and sort approved digital products from independent
          creators. Your search keyword is kept in the URL so results are easy
          to share and refine.
        </p>

        <form
          role="search"
          action="/explore"
          method="get"
          className="mt-8 flex flex-col gap-2 rounded-[1.5rem] border border-border bg-card p-2 shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)] sm:flex-row sm:items-center sm:rounded-full"
        >
          <label htmlFor="explore-search" className="sr-only">
            Search digital products
          </label>
          <div className="flex flex-1 items-center gap-3 px-4 py-1.5">
            <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input
              id="explore-search"
              name="search"
              type="search"
              defaultValue={keyword}
              placeholder="Search by product, creator, software, asset type, or tag…"
              className="h-10 w-full min-w-0 bg-transparent text-[0.95rem] text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-all hover:brightness-95 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98]"
          >
            <Search className="size-4" aria-hidden="true" />
            Search
          </button>
        </form>

        <div className="mt-8 rounded-[1.75rem] border border-border/80 bg-card p-6 shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)] sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[0.66rem] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                Search captured in URL
              </p>
              <p className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] text-card-foreground">
                {keyword ? (
                  <>
                    Keyword:{" "}
                    <span className="text-violet">“{keyword}”</span>
                  </>
                ) : (
                  "No keyword yet"
                )}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-muted-foreground">
              <SlidersHorizontal className="size-3.5" aria-hidden="true" />
              Listing in progress
            </span>
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">
            {keyword
              ? `Your homepage search landed here with the keyword in the URL. Matching approved products for “${keyword}” will appear here once the Explore Products page is connected to the catalog.`
              : "The full product grid is the next build step. It will search across every field below and show a clear empty state when nothing matches."}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {searchableFields.map((field) => (
              <span
                key={field}
                className="rounded-full border border-border/80 bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground"
              >
                {field}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <Link
            href="/"
            className={cn(
              buttonVariants({
                variant: "outline",
                className:
                  "h-10 rounded-full bg-card px-4 text-sm font-semibold dark:bg-transparent",
              })
            )}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </div>
    </section>
  )
}
