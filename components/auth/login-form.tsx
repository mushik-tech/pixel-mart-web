"use client"

import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { LogIn } from "lucide-react"
import { type BaseSyntheticEvent } from "react"
import { type FieldErrors, useForm } from "react-hook-form"

import { AuthCard } from "@/components/auth/auth-card"
import { getFirstFormError } from "@/components/auth/form-utils"
import { PasswordInput } from "@/components/auth/password-input"
import { GoogleIcon } from "@/components/brand/google-icon"
import { Button } from "@/components/ui/button"
import {
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { loginSchema, type LoginValues } from "@/lib/validations/auth"
import type { LoginAuthInfo } from "@/types/auth"

const inputClassName =
  "h-11 rounded-xl border-input bg-background/70 px-3.5 text-sm text-foreground placeholder:text-muted-foreground/75"

export function LoginForm() {
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  })

  const { errors } = form.formState

  function handleInvalid(formErrors: FieldErrors<LoginValues>) {
    toast.add({
      type: "error",
      title: "Please check your details",
      description:
        getFirstFormError(formErrors) ??
        "Some fields need attention before you continue.",
    })
  }

  function handleSubmit(_values: LoginValues, event?: BaseSyntheticEvent) {
    // `currentTarget` is cleared after the event finishes and validation is
    // async, so read the form from `target`, which stays attached.
    const formElement =
      event?.target instanceof HTMLFormElement ? event.target : null

    if (!formElement) {
      return
    }

    // Auth info is built straight from the form data, ready for the future
    // Better Auth login request.
    const authInfo = Object.fromEntries(
      new FormData(formElement)
    ) as unknown as LoginAuthInfo

    toast.add({
      type: "success",
      title: "Welcome back!",
      description: `Login details captured for ${authInfo.email}. Session sign-in will connect once Better Auth is wired to the server.`,
    })
  }

  function handleGoogle() {
    toast.add({
      type: "info",
      title: "Google sign-in is not connected yet",
      description:
        "Google OAuth will be enabled through Better Auth in the server step.",
    })
  }

  return (
    <AuthCard>
      <CardHeader className="gap-1.5 px-6 pb-0 pt-6 sm:px-7 sm:pt-7">
        <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Buyer account
        </p>
        <h1 className="font-display text-[1.75rem] font-semibold leading-tight tracking-[-0.04em] text-foreground">
          Welcome back.
        </h1>
        <p className="text-sm leading-6 text-muted-foreground">
          Log in with your email and password to continue.
        </p>
      </CardHeader>

      <CardContent className="px-6 pb-6 pt-5 sm:px-7 sm:pb-7">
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
            disabled={form.formState.isSubmitting}
            className="mt-5 h-11 w-full rounded-full text-sm font-semibold"
          >
            Log in
            <LogIn className="size-4" aria-hidden="true" />
          </Button>

          <FieldSeparator className="my-5 text-xs text-muted-foreground">
            or continue with
          </FieldSeparator>

          <Button
            type="button"
            variant="outline"
            onClick={handleGoogle}
            className="h-11 w-full rounded-full bg-background text-sm font-semibold"
          >
            <GoogleIcon />
            Continue with Google
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center border-t border-border/70 bg-muted/40 px-6 py-4 text-sm text-muted-foreground">
        <p>
          New to PixelMart?{" "}
          <Link
            href="/register"
            className="font-semibold text-foreground underline decoration-violet/60 underline-offset-4 transition-colors hover:text-violet focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Create an account
          </Link>
        </p>
      </CardFooter>
    </AuthCard>
  )
}
