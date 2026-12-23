"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, LogIn } from "lucide-react"
import { type BaseSyntheticEvent, useEffect, useState } from "react"
import { type FieldErrors, useForm } from "react-hook-form"

import { AuthCard } from "@/components/auth/auth-card"
import { useAuth } from "@/components/auth/auth-provider"
import { getFirstFormError } from "@/components/auth/form-utils"
import { PasswordInput } from "@/components/auth/password-input"
import { GoogleIcon } from "@/components/brand/google-icon"
import { Button } from "@/components/ui/button"
import { CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { authClient, getAuthProviders } from "@/lib/auth/client"
import { getAuthErrorMessage } from "@/lib/auth/errors"
import {
  dashboardPathForRole,
  normalizeRole,
  safeNextPath,
} from "@/lib/auth/roles"
import { loginSchema, type LoginValues } from "@/lib/validations/auth"
import type { LoginAuthInfo } from "@/types/auth"

const inputClassName =
  "h-11 rounded-xl border-input bg-background/70 px-3.5 text-sm text-foreground placeholder:text-muted-foreground/75"

interface LoginFormProps {
  /** Optional safe internal path to return to after login. */
  nextPath?: string | null
}

export function LoginForm({ nextPath }: LoginFormProps) {
  const router = useRouter()
  const { refreshSession } = useAuth()
  const [googleEnabled, setGoogleEnabled] = useState<boolean | null>(null)
  const [googlePending, setGooglePending] = useState(false)

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  })

  const { errors } = form.formState

  useEffect(() => {
    let active = true

    getAuthProviders()
      .then((providers) => {
        if (active) {
          setGoogleEnabled(providers.google)
        }
      })
      .catch(() => {
        if (active) {
          setGoogleEnabled(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  function handleInvalid(formErrors: FieldErrors<LoginValues>) {
    toast.add({
      type: "error",
      title: "Please check your details",
      description:
        getFirstFormError(formErrors) ??
        "Some fields need attention before you continue.",
    })
  }

  async function handleSubmit(
    _values: LoginValues,
    event?: BaseSyntheticEvent
  ) {
    // `currentTarget` is cleared after the event finishes and validation is
    // async, so read the form from `target`, which stays attached.
    const formElement =
      event?.target instanceof HTMLFormElement ? event.target : null

    if (!formElement) {
      return
    }

    // Auth info is built straight from the form data.
    const authInfo = Object.fromEntries(
      new FormData(formElement)
    ) as unknown as LoginAuthInfo

    const { data, error } = await authClient.signIn.email({
      email: authInfo.email.trim(),
      password: authInfo.password,
      rememberMe: true,
    })

    if (error) {
      toast.add({
        type: "error",
        title: "Unable to log in",
        description: getAuthErrorMessage(error, "login"),
      })
      return
    }

    const role = normalizeRole(
      (data?.user as { role?: unknown } | undefined)?.role
    )

    toast.add({
      type: "success",
      title: "Welcome back!",
      description: "You are logged in.",
    })

    await refreshSession()
    router.replace(safeNextPath(nextPath) ?? dashboardPathForRole(role))
    router.refresh()
  }

  async function handleGoogle() {
    setGooglePending(true)

    try {
      let enabled = googleEnabled

      if (enabled === null) {
        const providers = await getAuthProviders()
        enabled = providers.google
        setGoogleEnabled(enabled)
      }

      if (!enabled) {
        toast.add({
          type: "info",
          title: "Google sign-in is unavailable",
          description:
            "Google sign-in has not been configured yet. Please use your email and password instead.",
        })
        return
      }

      const callbackPath = safeNextPath(nextPath) ?? "/dashboard"
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}${callbackPath}`,
        errorCallbackURL: `${window.location.origin}/login`,
      })

      if (error) {
        toast.add({
          type: "error",
          title: "Google sign-in failed",
          description: getAuthErrorMessage(error, "google"),
        })
      }
    } catch {
      toast.add({
        type: "error",
        title: "Google sign-in failed",
        description: getAuthErrorMessage(null, "google"),
      })
    } finally {
      setGooglePending(false)
    }
  }

  return (
    <AuthCard>
      <CardHeader className="gap-1.5 px-6 pt-6 pb-0 sm:px-7 sm:pt-7">
        <p className="text-[0.66rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
          Buyer account
        </p>
        <h1 className="font-display text-[1.75rem] leading-tight font-semibold tracking-[-0.04em] text-foreground">
          Welcome back.
        </h1>
        <p className="text-sm leading-6 text-muted-foreground">
          Log in with your email and password to continue.
        </p>
      </CardHeader>

      <CardContent className="px-6 pt-5 pb-6 sm:px-7 sm:pb-7">
        <form
          noValidate
          aria-label="Log in to PixelMart"
          onSubmit={form.handleSubmit(handleSubmit, handleInvalid)}
        >
          <FieldGroup className="gap-4">
            <Field data-invalid={Boolean(errors.email)}>
              <FieldLabel htmlFor="login-email">Email</FieldLabel>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                className={inputClassName}
                {...form.register("email")}
              />
              <FieldError
                errors={[errors.email]}
                className="text-[0.8rem] leading-5"
              />
            </Field>

            <Field data-invalid={Boolean(errors.password)}>
              <FieldLabel htmlFor="login-password">Password</FieldLabel>
              <PasswordInput
                id="login-password"
                autoComplete="current-password"
                placeholder="Enter your password"
                aria-invalid={Boolean(errors.password)}
                className={inputClassName}
                {...form.register("password")}
              />
              <FieldError
                errors={[errors.password]}
                className="text-[0.8rem] leading-5"
              />
            </Field>
          </FieldGroup>

          <Button
            type="submit"
            disabled={form.formState.isSubmitting || googlePending}
            className="mt-5 h-11 w-full rounded-full text-sm font-semibold"
          >
            {form.formState.isSubmitting ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogIn className="size-4" aria-hidden="true" />
            )}
            {form.formState.isSubmitting ? "Logging in…" : "Log in"}
          </Button>

          <FieldSeparator className="my-5 text-xs text-muted-foreground">
            or continue with
          </FieldSeparator>

          <Button
            type="button"
            variant="outline"
            onClick={handleGoogle}
            disabled={googlePending || form.formState.isSubmitting}
            className="h-11 w-full rounded-full bg-background text-sm font-semibold"
          >
            {googlePending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <GoogleIcon />
            )}
            Continue with Google
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center border-t border-border/70 bg-muted/40 px-6 py-4 text-sm text-muted-foreground">
        <p>
          New to PixelMart?{" "}
          <Link
            href="/register"
            className="font-semibold text-foreground underline decoration-violet/60 underline-offset-4 transition-colors hover:text-violet focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Create an account
          </Link>
        </p>
      </CardFooter>
    </AuthCard>
  )
}
