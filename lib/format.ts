const numberFormatter = new Intl.NumberFormat("en-US")

/** Formats integer poisha as whole-taka BDT, e.g. 249000 -> "৳2,490". */
export function formatBDT(poisha: number): string {
  return `৳${numberFormatter.format(Math.round(poisha / 100))}`
}

/** Percentage discount derived from regular and discount prices in poisha. */
export function getDiscountPercent(
  regularPrice: number,
  discountPrice: number | null
): number {
  if (discountPrice === null || discountPrice >= regularPrice) {
    return 0
  }

  return Math.round(((regularPrice - discountPrice) / regularPrice) * 100)
}

export function formatSalesCount(count: number): string {
  if (count >= 1000) {
    const compact = count / 1000
    return `${Number.isInteger(compact) ? compact : compact.toFixed(1)}k`
  }

  return numberFormatter.format(count)
}

/** Deterministic short date for mock ISO dates, without local-time drift. */
export function formatShortDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(isoDate))
}
