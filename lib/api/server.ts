import { env } from "@/config/env"
import type { ApiSuccessResponse } from "@/types/api"

type ApiErrorPayload = {
  success?: boolean
  message?: string
}

/** Server-component fetch helper for public PixelMart API data. */
export async function fetchServerApi<T>(path: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    })
  } catch {
    throw new Error(
      "Unable to reach the PixelMart catalog. Make sure the API server is running and try again."
    )
  }

  let payload: ApiSuccessResponse<T> | ApiErrorPayload | null = null
  try {
    payload = (await response.json()) as ApiSuccessResponse<T> | ApiErrorPayload
  } catch {
    payload = null
  }

  if (
    !response.ok ||
    !payload ||
    payload.success !== true ||
    !("data" in payload)
  ) {
    const message =
      payload && "message" in payload && typeof payload.message === "string"
        ? payload.message
        : `The catalog request failed with status ${response.status}.`
    const error = new Error(message) as Error & { status?: number }
    error.status = response.status
    throw error
  }

  return payload.data
}
