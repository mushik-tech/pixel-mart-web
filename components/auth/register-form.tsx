"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2, UserPlus } from "lucide-react"
import { type BaseSyntheticEvent } from "react"
import { type FieldErrors, useForm } from "react-hook-form"

import { AuthCard } from "@/components/auth/auth-card"
import { getFirstFormError } from "@/components/auth/form-utils"
import { PasswordInput } from "@/components/auth/password-input"
import { Button } from "@/components/ui/button"
import {
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth/client"
import { getAuthErrorMessage } from "@/lib/auth/errors"
import {
  validateEmail,
  validateImageUrl,
  validateName,
  validatePassword,
  type RegisterValues,
} from "@/lib/validations/auth"
import type { RegisterAuthInfo } from "@/types/auth"

const inputClassName =
  "h-11 rounded-xl border-input bg-background/70 px-3.5 text-sm text-foreground placeholder:text-muted-foreground/75"

export function RegisterForm() {
  const router = useRouter()
  const form = useForm<RegisterValues>({
    defaultValues: { name: "", email: "", image: "", password: "" },
    mode: "onTouched",
  })

  const { errors } = form.formState

  function handleInvalid(formErrors: FieldErrors<RegisterValues>) {
    toast.add({
      type: "error",
      title: "Please check your details",
      description:
        getFirstFormError(formErrors) ??
        "Some fields need attention before you continue.",
    })
  }

  async function handleSubmit(
    _values: RegisterValues,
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
    ) as unknown as RegisterAuthInfo

    const displayName = authInfo.name.trim()
    const email = authInfo.email.trim().toLowerCase()
    const image = authInfo.image.trim()

    const { error } = await authClient.signUp.email({
      name: displayName,
      email,
      password: authInfo.password,
      image: image === "" ? undefined : image,
    })

    if (error) {
      toast.add({
        type: "error",
        title: "Unable to create account",
        description: getAuthErrorMessage(error, "register"),
      })
      return
    }

    toast.add({
      type: "success",
      title: "Account created",
      description: `Welcome to PixelMart, ${displayName}. Log in with ${email} to continue.`,
      actionProps: {
        children: "Log in",
        onClick: () => router.push("/login"),
      },
    })

    form.reset()
    // Registration never creates a session; the user logs in next.
    router.push("/login")
    router.refresh()
  }

  return (
    <AuthCard>
      <CardHeader className="gap-1.5 px-6 pb-0 pt-6 sm:px-7 sm:pt-7">
        <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Create account
        </p>
        <h1 className="font-display text-[1.75rem] font-semibold leading-tight tracking-[-0.04em] text-foreground">
          Join PixelMart.
        </h1>
        <p className="text-sm leading-6 text-muted-foreground">
          Set up your free buyer account in a few seconds.
        </p>
      </CardHeader>

      <CardContent className="px-6 pb-6 pt-5 sm:px-7 sm:pb-7">
        <form
          noValidate
          aria-label="Create a PixelMart account"
          onSubmit={form.handleSubmit(handleSubmit, handleInvalid)}
        >
          <FieldGroup className="gap-3.5">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.name)}>
                <FieldLabel htmlFor="register-name">Full name</FieldLabel>
                <Input
                  id="register-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Ayesha Rahman"
                  aria-invalid={Boolean(errors.name)}
                  className={inputClassName}
                  {...form.register("name", {
                    validate: (value) => validateName(value) ?? true,
                  })}
                />
                <FieldError
                  errors={[errors.name]}
                  className="text-[0.8rem] leading-5"
                />
              </Field>

              <Field data-invalid={Boolean(errors.email)}>
                <FieldLabel htmlFor="register-email">Email</FieldLabel>
                <Input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  className={inputClassName}
                  {...form.register("email", {
                    validate: (value) => validateEmail(value) ?? true,
                  })}
                />
                <FieldError
                  errors={[errors.email]}
                  className="text-[0.8rem] leading-5"
                />
              </Field>
            </div>

            <Field data-invalid={Boolean(errors.image)}>
              <FieldLabel htmlFor="register-image">
                Profile photo URL{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Input
                id="register-image"
                type="url"
                inputMode="url"
                autoComplete="photo"
                placeholder="https://res.cloudinary.com/…/avatar.jpg"
                aria-invalid={Boolean(errors.image)}
                className={inputClassName}
                {...form.register("image", {
                  validate: (value) => validateImageUrl(value) ?? true,
                })}
              />
              <FieldError
                errors={[errors.image]}
                className="text-[0.8rem] leading-5"
              />
            </Field>

            <Field data-invalid={Boolean(errors.password)}>
              <FieldLabel htmlFor="register-password">Password</FieldLabel>
              <PasswordInput
                id="register-password"
                autoComplete="new-password"
                placeholder="Create a password"
                aria-invalid={Boolean(errors.password)}
                className={inputClassName}
                {...form.register("password", {
                  validate: (value) => validatePassword(value) ?? true,
                })}
              />
              <FieldDescription className="text-xs leading-5">
                6+ characters with at least one uppercase and one lowercase
                letter.
              </FieldDescription>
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
            {form.formState.isSubmitting ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <UserPlus className="size-4" aria-hidden="true" />
            )}
            {form.formState.isSubmitting
              ? "Creating account…"
              : "Create account"}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center border-t border-border/70 bg-muted/40 px-6 py-4 text-sm text-muted-foreground">
        <p>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-foreground underline decoration-violet/60 underline-offset-4 transition-colors hover:text-violet focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Log in
          </Link>
        </p>
      </CardFooter>
    </AuthCard>
  )
}
