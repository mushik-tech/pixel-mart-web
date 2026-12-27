"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import {
  ArrowRight,
  CircleCheck,
  CircleX,
  Clock3,
  Loader2,
  RefreshCw,
  Send,
  ShieldCheck,
  Store,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { apiFetch } from "@/lib/api/client"
import { cn } from "@/lib/utils"
import {
  validateSellerApplication,
  type SellerApplicationErrors,
  type SellerApplicationField,
  type SellerApplicationValues,
} from "@/lib/validations/seller-application"
import type { AuthUser } from "@/types/auth"
import type {
  MySellerApplicationsData,
  SellerApplication,
  SellerApplicationEnvelope,
  SellerApplicationStatus,
} from "@/types/seller-applications"

function formatDate(value: string | null) {
  if (!value) return "—"

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value))
}

function statusLabel(status: SellerApplicationStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const statusClass: Record<SellerApplicationStatus, string> = {
  pending: "bg-amber-500/10 text-amber-800 dark:text-amber-200",
  approved: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  rejected: "bg-destructive/10 text-destructive",
}

function StatusBadge({ status }: { status: SellerApplicationStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        statusClass[status]
      )}
    >
      {status === "pending" ? (
        <Clock3 className="size-3.5" aria-hidden="true" />
      ) : status === "approved" ? (
        <CircleCheck className="size-3.5" aria-hidden="true" />
      ) : (
        <CircleX className="size-3.5" aria-hidden="true" />
      )}
      {statusLabel(status)}
    </span>
  )
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback
}

function initialValuesFor(user: AuthUser): SellerApplicationValues {
  return {
    storeName: "",
    storeDescription: "",
    contactEmail: user.email,
    contactPhone: "",
  }
}

function valuesFromApplication(
  application: SellerApplication
): SellerApplicationValues {
  return {
    storeName: application.storeName,
    storeDescription: application.storeDescription,
    contactEmail: application.contactEmail ?? "",
    contactPhone: application.contactPhone ?? "",
  }
}

interface SellerOnboardingProps {
  user: AuthUser
}

export function SellerOnboarding({ user }: SellerOnboardingProps) {
  const [applications, setApplications] = useState<SellerApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [values, setValues] = useState<SellerApplicationValues>(() =>
    initialValuesFor(user)
  )
  const [errors, setErrors] = useState<SellerApplicationErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const loadApplications = useCallback(async () => {
    setLoading(true)
    setLoadError(null)

    try {
      const response = await apiFetch<{
        success: true
        data: MySellerApplicationsData
      }>("/api/seller-applications/me")
      setApplications(response.data.applications)
    } catch (error) {
      setLoadError(
        getErrorMessage(
          error,
          "Unable to load your seller application status. Please try again."
        )
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Fetching the applicant's persisted status is the external synchronization.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadApplications()
  }, [loadApplications])

  const currentApplication = applications[0] ?? null

  const approvedSeller =
    user.role === "seller" && currentApplication?.status !== "rejected"

  function clearError(field: SellerApplicationField) {
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function updateField(field: SellerApplicationField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    clearError(field)
  }

  function openNewApplicationForm() {
    setValues(
      currentApplication
        ? valuesFromApplication(currentApplication)
        : initialValuesFor(user)
    )
    setErrors({})
    setShowForm(true)
  }

  async function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validateSellerApplication(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setSubmitting(true)

    try {
      const response = await apiFetch<{
        success: true
        data: SellerApplicationEnvelope
      }>("/api/seller-applications", {
        method: "POST",
        body: {
          storeName: values.storeName,
          storeDescription: values.storeDescription,
          contactEmail: values.contactEmail,
          contactPhone: values.contactPhone,
        },
      })

      setApplications((current) => [
        response.data.application,
        ...current.filter((item) => item.id !== response.data.application.id),
      ])
      setShowForm(false)
      setValues(initialValuesFor(user))
      setErrors({})
      toast.add({
        type: "success",
        title: "Application submitted",
        description:
          "Your seller application is now Pending Admin review.",
      })
    } catch (error) {
      toast.add({
        type: "error",
        title: "Unable to submit application",
        description: getErrorMessage(error, "Please try again."),
      })
    } finally {
      setSubmitting(false)
    }
  }

  const showApproved = approvedSeller || currentApplication?.status === "approved"
  const showPending =
    !showApproved && currentApplication?.status === "pending"
  const showRejected =
    !showApproved && currentApplication?.status === "rejected"
  const showBlankForm =
    !showApproved && !showPending && !showRejected

  return (
    <section
      aria-labelledby="become-a-seller-title"
      className="mx-auto max-w-5xl px-5 py-12 sm:px-8 lg:px-10 lg:py-16"
    >
      <div className="max-w-3xl">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-violet">
          Seller onboarding
        </p>
        <h1
          id="become-a-seller-title"
          className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground text-balance sm:text-4xl"
        >
          Become a Seller
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Apply to open your PixelMart storefront. Admin reviews every
          application; once approved, your account becomes a Seller and you can
          publish digital products from the Seller Dashboard.
        </p>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-muted-foreground">
          <ShieldCheck className="size-4 text-violet" aria-hidden="true" />
          Private to signed-in Buyers — signed in as {user.email}
        </p>
      </div>

      <div className="mt-8">
        {loading ? (
          <Card className="border-border/80">
            <CardContent className="flex items-center gap-3 py-10 text-sm text-muted-foreground">
              <Loader2
                className="size-5 animate-spin text-violet"
                aria-hidden="true"
              />
              Checking your seller application status…
            </CardContent>
          </Card>
        ) : loadError ? (
          <Card className="border-border/80">
            <CardContent className="flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-foreground">
                  Unable to load your status
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{loadError}</p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => void loadApplications()}
              >
                <RefreshCw aria-hidden="true" />
                Retry
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {showApproved ? (
              <Card className="border-border/80">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet">
                        Application status
                      </p>
                      <CardTitle className="mt-1 font-display text-2xl text-foreground">
                        You are an approved Seller
                      </CardTitle>
                    </div>
                    <StatusBadge status="approved" />
                  </div>
                  <CardDescription>
                    Your store is approved and your account has Seller access.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {currentApplication ? (
                    <dl className="grid gap-4 sm:grid-cols-2">
                      <Detail
                        label="Store name"
                        value={currentApplication.storeName}
                      />
                      <Detail
                        label="Submitted"
                        value={formatDate(currentApplication.submittedAt)}
                      />
                      <Detail
                        label="Approved"
                        value={formatDate(currentApplication.reviewedAt)}
                      />
                      <Detail
                        label="Contact email"
                        value={currentApplication.contactEmail ?? "—"}
                      />
                      <div className="sm:col-span-2">
                        <Detail
                          label="Store description"
                          value={currentApplication.storeDescription}
                        />
                      </div>
                      {currentApplication.decisionReason ? (
                        <div className="sm:col-span-2">
                          <Detail
                            label="Decision note"
                            value={currentApplication.decisionReason}
                          />
                        </div>
                      ) : null}
                    </dl>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Your account has Seller access. Open the Seller Dashboard
                      to manage your storefront and products.
                    </p>
                  )}
                </CardContent>
                <CardFooter className="justify-end">
                  <Link
                    href="/dashboard/seller"
                    className={cn(
                      buttonVariants({
                        className: "h-10 rounded-full px-5 font-semibold",
                      })
                    )}
                  >
                    Go to Seller Dashboard
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </CardFooter>
              </Card>
            ) : null}

            {showPending && currentApplication ? (
              <Card className="border-border/80">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet">
                        Application status
                      </p>
                      <CardTitle className="mt-1 font-display text-2xl text-foreground">
                        Your application is under review
                      </CardTitle>
                    </div>
                    <StatusBadge status="pending" />
                  </div>
                  <CardDescription>
                    Admin will review your store details and approve or reject
                    your application. You cannot access Seller Dashboard
                    features while your application is pending.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <dl className="grid gap-4 sm:grid-cols-2">
                    <Detail
                      label="Store name"
                      value={currentApplication.storeName}
                    />
                    <Detail
                      label="Submitted"
                      value={formatDate(currentApplication.submittedAt)}
                    />
                    <Detail
                      label="Contact email"
                      value={currentApplication.contactEmail ?? "—"}
                    />
                    <Detail
                      label="Contact phone"
                      value={currentApplication.contactPhone ?? "—"}
                    />
                    <div className="sm:col-span-2">
                      <Detail
                        label="Store description"
                        value={currentApplication.storeDescription}
                      />
                    </div>
                  </dl>
                </CardContent>
                <CardFooter className="justify-end">
                  <Link
                    href="/dashboard/buyer"
                    className={cn(
                      buttonVariants({
                        variant: "outline",
                        className: "h-10 rounded-full px-5 font-semibold",
                      })
                    )}
                  >
                    Back to Buyer Dashboard
                  </Link>
                </CardFooter>
              </Card>
            ) : null}

            {showRejected && currentApplication ? (
              <Card className="border-border/80">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet">
                        Application status
                      </p>
                      <CardTitle className="mt-1 font-display text-2xl text-foreground">
                        Your application was rejected
                      </CardTitle>
                    </div>
                    <StatusBadge status="rejected" />
                  </div>
                  <CardDescription>
                    Admin reviewed your application and did not approve Seller
                    access. You can review the reason below and submit a new,
                    updated application.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {currentApplication.decisionReason ? (
                    <div className="rounded-xl border border-destructive/25 bg-destructive/5 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-destructive">
                        Rejection reason
                      </p>
                      <p className="mt-1.5 text-sm leading-6 text-foreground">
                        {currentApplication.decisionReason}
                      </p>
                    </div>
                  ) : null}
                  <dl className="grid gap-4 sm:grid-cols-2">
                    <Detail
                      label="Store name"
                      value={currentApplication.storeName}
                    />
                    <Detail
                      label="Reviewed"
                      value={formatDate(currentApplication.reviewedAt)}
                    />
                    <div className="sm:col-span-2">
                      <Detail
                        label="Store description"
                        value={currentApplication.storeDescription}
                      />
                    </div>
                  </dl>
                </CardContent>
                {!showForm ? (
                  <CardFooter className="justify-end">
                    <Button
                      type="button"
                      onClick={openNewApplicationForm}
                      className="h-10 rounded-full px-5 font-semibold"
                    >
                      <Send aria-hidden="true" />
                      Submit a new application
                    </Button>
                  </CardFooter>
                ) : null}
              </Card>
            ) : null}

            {(showBlankForm || (showRejected && showForm)) ? (
              <Card className="border-border/80">
                <CardHeader>
                  <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet/12 text-violet">
                      <Store className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <CardTitle className="font-display text-2xl text-foreground">
                        {showRejected
                          ? "Submit a new application"
                          : "Seller application"}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        Tell us about your store. You must be signed in as a
                        Buyer to apply; every field marked required is needed
                        before submission.
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <form onSubmit={(event) => void submitApplication(event)} noValidate>
                  <CardContent>
                    <FieldGroup>
                      <Field data-invalid={Boolean(errors.storeName)}>
                        <FieldLabel htmlFor="store-name">
                          Store name
                        </FieldLabel>
                        <Input
                          id="store-name"
                          name="storeName"
                          value={values.storeName}
                          onChange={(event) =>
                            updateField("storeName", event.target.value)
                          }
                          placeholder="e.g. Studio Kotha Digital Assets"
                          maxLength={80}
                          autoComplete="organization"
                          aria-invalid={Boolean(errors.storeName)}
                          className="h-11 rounded-xl px-3.5"
                          required
                        />
                        {errors.storeName ? (
                          <FieldError>{errors.storeName}</FieldError>
                        ) : (
                          <FieldDescription>
                            2–80 characters. This name appears on your public
                            storefront.
                          </FieldDescription>
                        )}
                      </Field>

                      <Field data-invalid={Boolean(errors.storeDescription)}>
                        <FieldLabel htmlFor="store-description">
                          Store description
                        </FieldLabel>
                        <Textarea
                          id="store-description"
                          name="storeDescription"
                          value={values.storeDescription}
                          onChange={(event) =>
                            updateField("storeDescription", event.target.value)
                          }
                          placeholder="Describe the digital products you plan to sell, who they are for, and how you support buyers."
                          maxLength={1000}
                          rows={5}
                          aria-invalid={Boolean(errors.storeDescription)}
                          className="min-h-32 rounded-xl px-3.5 py-3"
                          required
                        />
                        {errors.storeDescription ? (
                          <FieldError>{errors.storeDescription}</FieldError>
                        ) : (
                          <FieldDescription>
                            10–1000 characters. Admin uses this to review your
                            application.
                          </FieldDescription>
                        )}
                      </Field>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <Field data-invalid={Boolean(errors.contactEmail)}>
                          <FieldLabel htmlFor="contact-email">
                            Contact email
                          </FieldLabel>
                          <Input
                            id="contact-email"
                            name="contactEmail"
                            type="email"
                            value={values.contactEmail}
                            onChange={(event) =>
                              updateField("contactEmail", event.target.value)
                            }
                            placeholder="you@example.com"
                            maxLength={254}
                            autoComplete="email"
                            aria-invalid={Boolean(errors.contactEmail)}
                            className="h-11 rounded-xl px-3.5"
                            required
                          />
                          {errors.contactEmail ? (
                            <FieldError>{errors.contactEmail}</FieldError>
                          ) : (
                            <FieldDescription>
                              Where Admin can reach you about this application.
                            </FieldDescription>
                          )}
                        </Field>

                        <Field data-invalid={Boolean(errors.contactPhone)}>
                          <FieldLabel htmlFor="contact-phone">
                            Contact phone{" "}
                            <span className="font-normal text-muted-foreground">
                              (optional)
                            </span>
                          </FieldLabel>
                          <Input
                            id="contact-phone"
                            name="contactPhone"
                            type="tel"
                            value={values.contactPhone}
                            onChange={(event) =>
                              updateField("contactPhone", event.target.value)
                            }
                            placeholder="+880 1XXX XXXXXX"
                            maxLength={30}
                            autoComplete="tel"
                            aria-invalid={Boolean(errors.contactPhone)}
                            className="h-11 rounded-xl px-3.5"
                          />
                          {errors.contactPhone ? (
                            <FieldError>{errors.contactPhone}</FieldError>
                          ) : (
                            <FieldDescription>
                              6–30 characters using digits, spaces, +, -, or
                              parentheses.
                            </FieldDescription>
                          )}
                        </Field>
                      </div>
                    </FieldGroup>
                  </CardContent>
                  <CardFooter className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    {showRejected && showForm ? (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={submitting}
                        onClick={() => {
                          setShowForm(false)
                          setErrors({})
                        }}
                        className="h-10 rounded-full px-5 font-semibold"
                      >
                        Cancel
                      </Button>
                    ) : null}
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="h-10 rounded-full px-5 font-semibold"
                    >
                      {submitting ? (
                        <Loader2 className="animate-spin" aria-hidden="true" />
                      ) : (
                        <Send aria-hidden="true" />
                      )}
                      {submitting ? "Submitting…" : "Submit application"}
                    </Button>
                  </CardFooter>
                </form>
              </Card>
            ) : null}

            {applications.length > 1 ? (
              <Card className="border-border/80">
                <CardHeader>
                  <CardTitle className="text-base text-foreground">
                    Previous applications
                  </CardTitle>
                  <CardDescription>
                    Earlier seller applications and Admin decisions are kept
                    for your records.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {applications.slice(1).map((application) => (
                      <li
                        key={application.id}
                        className="rounded-xl border border-border/70 bg-secondary/25 p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-foreground">
                              {application.storeName}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              Submitted {formatDate(application.submittedAt)}
                            </p>
                          </div>
                          <StatusBadge status={application.status} />
                        </div>
                        {application.status === "rejected" &&
                        application.decisionReason ? (
                          <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            <span className="font-medium text-foreground">
                              Reason:{" "}
                            </span>
                            {application.decisionReason}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ) : null}
          </div>
        )}
      </div>
    </section>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-border/70 bg-card p-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium  wrap-break-word whitespace-pre-line text-foreground">
        {value}
      </dd>
    </div>
  )
}
