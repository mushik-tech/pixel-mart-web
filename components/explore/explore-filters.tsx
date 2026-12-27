"use client"

import { useState, useTransition, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Loader2, RotateCcw, Search, SlidersHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  EXPLORE_FILE_TYPES,
  EXPLORE_RATING_OPTIONS,
  EXPLORE_SORT_OPTIONS,
  buildExploreQueryString,
  createEmptyExploreFilters,
  hasActiveExploreFilters,
  type ExploreFilterValues,
} from "@/lib/explore"
import { cn } from "@/lib/utils"
import type { Category } from "@/types/products"

interface ExploreFiltersProps {
  categories: Category[]
  initialFilters: ExploreFilterValues
  total: number
}

const labelClass =
  "text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground"

function validateFilters(filters: ExploreFilterValues): string | null {
  const pricePattern = /^\d+(\.\d{1,2})?$/

  if (filters.search.length > 100) {
    return "Search keyword must be 100 characters or fewer."
  }

  if (filters.minPrice && !pricePattern.test(filters.minPrice)) {
    return "Minimum price must be a valid BDT amount with up to 2 decimal places."
  }

  if (filters.maxPrice && !pricePattern.test(filters.maxPrice)) {
    return "Maximum price must be a valid BDT amount with up to 2 decimal places."
  }

  if (filters.minPrice && filters.maxPrice) {
    if (Number(filters.minPrice) > Number(filters.maxPrice)) {
      return "Minimum price cannot be greater than maximum price."
    }
  }

  return null
}

/**
 * Search, filter, and sort form for Explore. Dropdown/input changes only
 * update the form state; the backend request is made after clicking Search,
 * Apply filters, or Reset filters, and the query is kept in the URL.
 */
export function ExploreFilters({
  categories,
  initialFilters,
  total,
}: ExploreFiltersProps) {
  const router = useRouter()
  const [filters, setFilters] = useState<ExploreFilterValues>(initialFilters)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const hasActiveFilters =
    hasActiveExploreFilters(filters) ||
    (Boolean(filters.sort) && filters.sort !== "newest")

  const categoryOptions = [
    { value: "all", label: "All categories" },
    ...categories.map((category) => ({
      value: category.slug,
      label: category.name,
    })),
  ]
  const ratingOptions = [
    { value: "all", label: "Any rating" },
    ...EXPLORE_RATING_OPTIONS,
  ]
  const fileTypeOptions = [
    { value: "all", label: "All file types" },
    ...EXPLORE_FILE_TYPES.map((fileType) => ({
      value: fileType,
      label: fileType,
    })),
  ]
  const sortOptions = EXPLORE_SORT_OPTIONS.map((option) => ({
    value: option.value,
    label: option.label,
  }))

  function navigate(next: ExploreFilterValues) {
    const query = buildExploreQueryString(next, 1)
    startTransition(() => {
      router.push(query ? `/explore?${query}` : "/explore")
    })
  }

  function apply(next: ExploreFilterValues) {
    const validationError = validateFilters(next)
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    navigate(next)
  }

  function updateField<K extends keyof ExploreFilterValues>(
    key: K,
    value: ExploreFilterValues[K]
  ) {
    setFilters((current) => ({ ...current, [key]: value }))
    setError(null)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    apply(filters)
  }

  function resetFilters() {
    const empty = createEmptyExploreFilters()
    setFilters(empty)
    setError(null)
    navigate(empty)
  }

  const selectedCategory = filters.category || "all"
  const selectedRating = filters.rating || "all"
  const selectedFileType = filters.fileType || "all"
  const selectedSort = EXPLORE_SORT_OPTIONS.some(
    (option) => option.value === filters.sort
  )
    ? filters.sort
    : "newest"

  return (
    <div className="rounded-[1.5rem] border border-border/80 bg-card p-4 shadow-[0_18px_40px_-34px_rgba(14,14,17,0.5)] sm:p-5">
      <form
        role="search"
        aria-label="Search, filter, and sort products"
        onSubmit={handleSubmit}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Label htmlFor="explore-search" className="sr-only">
              Search digital products
            </Label>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="explore-search"
              name="search"
              type="search"
              maxLength={100}
              value={filters.search}
              onChange={(event) => updateField("search", event.target.value)}
              placeholder="Search products, creators, software, asset type, or tags…"
              className="h-11 w-full rounded-full border-input bg-background pl-11 pr-4 text-sm placeholder:text-muted-foreground"
            />
          </div>
          <Button
            type="submit"
            disabled={isPending}
            className="h-11 shrink-0 rounded-full px-6 text-sm font-semibold"
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Search className="size-4" aria-hidden="true" />
            )}
            Search
          </Button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="min-w-0">
            <Label htmlFor="explore-category" className={labelClass}>
              Category
            </Label>
            <Select
              items={categoryOptions}
              value={selectedCategory}
              onValueChange={(value) =>
                updateField(
                  "category",
                  value === "all" || value == null ? "" : String(value)
                )
              }
            >
              <SelectTrigger
                id="explore-category"
                aria-label="Filter by category"
                className="mt-1.5"
              >
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="min-w-0">
            <Label htmlFor="explore-min-price" className={labelClass}>
              Min price (৳)
            </Label>
            <Input
              id="explore-min-price"
              name="minPrice"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              value={filters.minPrice}
              onChange={(event) => updateField("minPrice", event.target.value)}
              className="mt-1.5 h-10 rounded-xl text-sm"
            />
          </div>

          <div className="min-w-0">
            <Label htmlFor="explore-max-price" className={labelClass}>
              Max price (৳)
            </Label>
            <Input
              id="explore-max-price"
              name="maxPrice"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="Any"
              value={filters.maxPrice}
              onChange={(event) => updateField("maxPrice", event.target.value)}
              className="mt-1.5 h-10 rounded-xl text-sm"
            />
          </div>

          <div className="min-w-0">
            <Label htmlFor="explore-rating" className={labelClass}>
              Rating
            </Label>
            <Select
              items={ratingOptions}
              value={selectedRating}
              onValueChange={(value) =>
                updateField(
                  "rating",
                  value === "all" || value == null ? "" : String(value)
                )
              }
            >
              <SelectTrigger
                id="explore-rating"
                aria-label="Filter by rating"
                className="mt-1.5"
              >
                <SelectValue placeholder="Any rating" />
              </SelectTrigger>
              <SelectContent>
                {ratingOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="min-w-0">
            <Label htmlFor="explore-file-type" className={labelClass}>
              File type
            </Label>
            <Select
              items={fileTypeOptions}
              value={selectedFileType}
              onValueChange={(value) =>
                updateField(
                  "fileType",
                  value === "all" || value == null ? "" : String(value)
                )
              }
            >
              <SelectTrigger
                id="explore-file-type"
                aria-label="Filter by file type"
                className="mt-1.5"
              >
                <SelectValue placeholder="All file types" />
              </SelectTrigger>
              <SelectContent>
                {fileTypeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="min-w-0">
            <Label htmlFor="explore-sort" className={labelClass}>
              Sort by
            </Label>
            <Select
              items={sortOptions}
              value={selectedSort}
              onValueChange={(value) => {
                const nextSort = value == null ? "" : String(value)
                updateField("sort", nextSort === "newest" ? "" : nextSort)
              }}
            >
              <SelectTrigger
                id="explore-sort"
                aria-label="Sort products"
                className="mt-1.5"
              >
                <SelectValue placeholder="Recently added" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {error ? (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
            <span>
              <span className="font-semibold text-foreground">{total}</span>{" "}
              approved product{total === 1 ? "" : "s"} match your search
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                onClick={resetFilters}
                disabled={isPending}
                className="h-10 rounded-full px-4 text-xs font-semibold"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Reset filters
              </Button>
            ) : null}
            <Button
              type="submit"
              variant="ink"
              disabled={isPending}
              className={cn("h-10 rounded-full px-5 text-xs font-semibold")}
            >
              {isPending ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              ) : null}
              Apply filters
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
