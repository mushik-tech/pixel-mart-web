"use client"

import { useState } from "react"
import { Loader2, LogOut } from "lucide-react"

import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface LogoutButtonProps {
  className?: string
  variant?: "ghost" | "outline"
}

/** Calls Better Auth sign-out, clears the session, and returns to Home. */
export function LogoutButton({
  className,
  variant = "ghost",
}: LogoutButtonProps) {
  const { signOut } = useAuth()
  const [pending, setPending] = useState(false)

  async function handleLogout() {
    setPending(true)
    try {
      await signOut()
    } finally {
      setPending(false)
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      onClick={handleLogout}
      disabled={pending}
      className={cn(
        "h-10 rounded-full px-4 text-sm font-semibold",
        className
      )}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <LogOut className="size-4" aria-hidden="true" />
      )}
      Log out
    </Button>
  )
}
