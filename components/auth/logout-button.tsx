"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, LogOut } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth/client"
import { cn } from "@/lib/utils"

interface LogoutButtonProps {
  className?: string
  variant?: "ghost" | "outline"
  /** Optional side effect, such as closing a menu, when logout starts. */
  onClick?: () => void
}

/** Calls Better Auth sign-out, clears the session, and returns to Home. */
export function LogoutButton({
  className,
  variant = "ghost",
  onClick,
}: LogoutButtonProps) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function handleLogout() {
    onClick?.()
    setPending(true)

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

      toast.add({
        type: "success",
        title: "Logged out",
        description: "You have been signed out of PixelMart.",
      })
      router.replace("/")
      router.refresh()
    } catch {
      toast.add({
        type: "error",
        title: "Could not log out",
        description:
          "Unable to reach the PixelMart server. Please try again.",
      })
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
