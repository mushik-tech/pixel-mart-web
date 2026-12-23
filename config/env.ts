const DEFAULT_API_URL = "http://localhost:5000"

function normalizeBaseUrl(value: string): string {
  return value.replace(/\/+$/, "")
}

const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL

export const env = {
  apiBaseUrl: normalizeBaseUrl(configuredApiUrl?.trim() || DEFAULT_API_URL),
} as const
