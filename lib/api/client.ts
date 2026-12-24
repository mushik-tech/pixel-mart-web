import { env } from "@/config/env"
import type { ApiErrorResponse } from "@/types/api"

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  /** JSON request body. Serialized with JSON.stringify before sending. */
  body?: unknown
}

/**
 * Consistent error type for API requests.
 * `status` is 0 when the request could not reach the server.
 */
export class ApiError extends Error {
  readonly status: number
  readonly data: unknown

  constructor(message: string, status: number, data: unknown = null) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.data = data
  }
}

function buildUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  return `${env.apiBaseUrl}${normalizedPath}`
}

function extractErrorMessage(data: unknown): string | undefined {
  if (typeof data !== "object" || data === null) {
    return undefined
  }

  const candidate = data as Partial<ApiErrorResponse>
  return typeof candidate.message === "string" &&
    candidate.message.trim().length > 0
    ? candidate.message
    : undefined
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.status === 205) {
    return null
  }

  const text = await response.text()
  if (!text) {
    return null
  }

  try {
    return JSON.parse(text) as unknown
  } catch {
    return text
  }
}

/**
 * Small native-fetch wrapper for the PixelMart Express API.
 * Cookies are sent by default (`credentials: "include"`) so future
 * session-based authentication can be added without changing call sites.
 */
export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { body, headers, ...requestInit } = options

  const requestHeaders = new Headers(headers)
  requestHeaders.set("Accept", "application/json")

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData
  const hasBody = body !== undefined
  if (hasBody && !isFormData && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json")
  }

  let response: Response
  try {
    response = await fetch(buildUrl(path), {
      ...requestInit,
      headers: requestHeaders,
      body: hasBody ? (isFormData ? body : JSON.stringify(body)) : undefined,
      credentials: requestInit.credentials ?? "include",
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error
    }
    throw new ApiError("Unable to reach the server. Please try again.", 0)
  }

  const data = await parseResponseBody(response)

  if (!response.ok) {
    const message =
      extractErrorMessage(data) ??
      `Request failed with status ${response.status}`
    throw new ApiError(message, response.status, data)
  }

  return data as T
}
