import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  buildExploreHref,
  type ExploreFilterValues,
} from "@/lib/explore"
import { cn } from "@/lib/utils"
import type { ExplorePagination as PaginationMeta } from "@/types/explore"

interface ExplorePaginationProps {
  filters: ExploreFilterValues
  pagination: PaginationMeta
}

function getVisiblePages(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const pages: (number | "ellipsis")[] = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) pages.push("ellipsis")
  for (let page = start; page <= end; page += 1) {
    pages.push(page)
  }
  if (end < total - 1) pages.push("ellipsis")
  pages.push(total)

  return pages
}

export function ExplorePagination({
  filters,
  pagination,
}: ExplorePaginationProps) {
  const { page, totalPages } = pagination

  if (totalPages <= 1) {
    return null
  }

  const hasPrevious = page > 1
  const hasNext = page < totalPages
  const visiblePages = getVisiblePages(page, totalPages)

  return (
    <nav
      aria-label="Product pagination"
      className="mt-9 flex flex-wrap items-center justify-center gap-2"
    >
      {hasPrevious ? (
        <Link
          href={buildExploreHref(filters, page - 1)}
          rel="prev"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-10 gap-1 rounded-full px-4 text-sm"
          )}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Previous
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex h-10 items-center gap-1 rounded-full border border-border/60 px-4 text-sm text-muted-foreground/60"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Previous
        </span>
      )}

      <ul className="flex flex-wrap items-center justify-center gap-1.5">
        {visiblePages.map((item, index) =>
          item === "ellipsis" ? (
            <li
              key={`ellipsis-${index}`}
              aria-hidden="true"
              className="px-1.5 text-sm text-muted-foreground"
            >
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                href={buildExploreHref(filters, item)}
                aria-current={item === page ? "page" : undefined}
                aria-label={`Page ${item}`}
                className={cn(
                  buttonVariants({
                    variant: item === page ? "default" : "outline",
                  }),
                  "size-10 rounded-full p-0 text-sm font-semibold"
                )}
              >
                {item}
              </Link>
            </li>
          )
        )}
      </ul>

      {hasNext ? (
        <Link
          href={buildExploreHref(filters, page + 1)}
          rel="next"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-10 gap-1 rounded-full px-4 text-sm"
          )}
        >
          Next
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex h-10 items-center gap-1 rounded-full border border-border/60 px-4 text-sm text-muted-foreground/60"
        >
          Next
          <ChevronRight className="size-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  )
}
