"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Search } from "lucide-react"

interface HeroSearchProps {
  suggestions: string[]
}

/**
 * Reusable hero search. Submits to `/explore?search=<keyword>`; the plain GET
 * form action also works before hydration and keeps the keyword in the URL.
 */
export function HeroSearch({ suggestions }: HeroSearchProps) {
  const router = useRouter()
  const [query, setQuery] = useState("")

  function goToExplore(keyword: string) {
    const trimmed = keyword.trim()

    router.push(
      trimmed
        ? `/explore?search=${encodeURIComponent(trimmed)}`
        : "/explore"
    )
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    goToExplore(query)
  }

  return (
    <div>
      <form
        role="search"
        action="/explore"
        method="get"
        onSubmit={handleSubmit}
        className="flex flex-col gap-2 rounded-[1.75rem] border border-white/10 bg-white p-2 shadow-[0_28px_65px_-25px_rgba(0,0,0,0.75)] sm:flex-row sm:items-center sm:rounded-full"
      >
        <label htmlFor="hero-search" className="sr-only">
          Search digital products by name, description, creator, software,
          asset type, or tag
        </label>
        <div className="flex flex-1 items-center gap-3 px-4 py-1.5">
          <Search
            className="size-5 shrink-0 text-ink/45"
            aria-hidden="true"
          />
          <input
            id="hero-search"
            name="search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search UI kits, creators, software, or tags…"
            autoComplete="off"
            className="h-10 w-full min-w-0 bg-transparent text-[0.95rem] text-ink outline-none placeholder:text-ink/45"
          />
        </div>
        <button
          type="submit"
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-ink transition-all hover:bg-brand-strong hover:shadow-[0_10px_24px_-12px_rgba(200,245,96,0.9)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-violet/40 active:scale-[0.98]"
        >
          <Search className="size-4" aria-hidden="true" />
          Search
        </button>
      </form>

      <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-white/45">
        <span>Try searching</span>
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => goToExplore(suggestion)}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-medium text-white/70 transition-colors hover:border-brand/40 hover:bg-brand hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  )
}
