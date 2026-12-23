import type { FieldErrors } from "react-hook-form"

/** Picks the first validation message so forms can surface it in a toast. */
export function getFirstFormError(errors: FieldErrors): string | undefined {
  for (const error of Object.values(errors)) {
    if (
      error &&
      typeof error === "object" &&
      "message" in error &&
      typeof error.message === "string"
    ) {
      return error.message
    }
  }

  return undefined
}
