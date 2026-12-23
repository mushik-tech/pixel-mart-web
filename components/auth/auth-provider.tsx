"use client"

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react"
import { useRouter } from "next/navigation"

import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth/client"
import { normalizeAccountStatus, normalizeRole } from "@/lib/auth/roles"
import type { AuthUser } from "@/types/auth"

interface AuthContextValue {
  /** Active user, or null for guests / blocked accounts. */
  user: AuthUser | null
  isLoading: boolean
  refreshSession: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

interface SessionUserShape {
  id: string
  name: string
  email: string
  image?: string | null
  role?: string | null
  accountStatus?: string | null
  emailVerified?: boolean
}

/**
 * Keeps the Better Auth session in sync across the header, forms, and
 * protected pages. The session cookie persists across reloads, so `useSession`
 * is the source of truth after a refresh.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { data, isPending, refetch } = authClient.useSession()
  const sessionUser = data?.user as SessionUserShape | undefined

  const user = useMemo<AuthUser | null>(() => {
    if (!sessionUser) {
      return null
    }

    const accountStatus = normalizeAccountStatus(sessionUser.accountStatus)

    if (accountStatus !== "active") {
      return null
    }

    return {
      id: sessionUser.id,
      name: sessionUser.name,
      email: sessionUser.email,
      image: sessionUser.image ?? null,
      role: normalizeRole(sessionUser.role),
      accountStatus,
      emailVerified: Boolean(sessionUser.emailVerified),
    }
  }, [sessionUser])

  const refreshSession = useCallback(async () => {
    await refetch()
  }, [refetch])

  const signOut = useCallback(async () => {
    try {
      const { error } = await authClient.signOut()

      if (error) {
        toast.add({
          type: "error",
          title: "Could not log out",
          description: error.message ?? "Please try again.",
        })
        return
      }
    } catch {
      toast.add({
        type: "error",
        title: "Could not log out",
        description:
          "Unable to reach the PixelMart server. Please try again.",
      })
      return
    }

    await refetch()
    toast.add({
      type: "success",
      title: "Logged out",
      description: "You have been signed out of PixelMart.",
    })
    router.replace("/")
    router.refresh()
  }, [refetch, router])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading: isPending,
      refreshSession,
      signOut,
    }),
    [user, isPending, refreshSession, signOut]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }

  return context
}
