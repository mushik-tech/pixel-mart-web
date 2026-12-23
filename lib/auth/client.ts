"use client"

import { inferAdditionalFields } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

import { env } from "@/config/env"
import { apiFetch } from "@/lib/api/client"
import type { ApiSuccessResponse } from "@/types/api"

/**
 * Better Auth browser client. Requests go to the Express API at
 * `NEXT_PUBLIC_API_URL` with credentials enabled so the session cookie is
 * stored and sent across ports/domains.
 */
export const authClient = createAuthClient({
  baseURL: env.apiBaseUrl,
  basePath: "/api/auth",
  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: "string",
          required: false,
          defaultValue: "buyer",
          input: false,
        },
        accountStatus: {
          type: "string",
          required: false,
          defaultValue: "active",
          input: false,
        },
      },
    }),
  ],
  fetchOptions: {
    credentials: "include",
  },
})

export interface AuthProviders {
  google: boolean
}

/** Tells the UI which social providers are actually configured on the server. */
export async function getAuthProviders(): Promise<AuthProviders> {
  const response = await apiFetch<ApiSuccessResponse<AuthProviders>>(
    "/api/auth/providers"
  )
  return response.data
}
