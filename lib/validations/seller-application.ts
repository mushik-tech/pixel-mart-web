/**
 * Plain TypeScript validation for the Become a Seller forms.
 * No validation library is used, matching the rest of the project.
 */

export interface SellerApplicationValues {
  storeName: string
  storeDescription: string
  contactEmail: string
  contactPhone: string
}

export type SellerApplicationField = keyof SellerApplicationValues
export type SellerApplicationErrors = Partial<
  Record<SellerApplicationField, string>
>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^[+0-9().\-\s]{6,30}$/

export function validateStoreName(value: string): string | null {
  const storeName = value.trim()

  if (storeName.length < 2) {
    return "Store name must be at least 2 characters."
  }

  if (storeName.length > 80) {
    return "Store name must be 80 characters or fewer."
  }

  return null
}

export function validateStoreDescription(value: string): string | null {
  const description = value.trim()

  if (description.length < 10) {
    return "Store description must be at least 10 characters."
  }

  if (description.length > 1000) {
    return "Store description must be 1000 characters or fewer."
  }

  return null
}

export function validateContactEmail(value: string): string | null {
  const email = value.trim().toLowerCase()

  if (!email) {
    return "Contact email is required."
  }

  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return "Enter a valid contact email address."
  }

  return null
}

export function validateContactPhone(value: string): string | null {
  const phone = value.trim()

  if (!phone) {
    return null
  }

  if (!PHONE_PATTERN.test(phone)) {
    return "Contact phone must be 6-30 characters using digits, spaces, +, -, or parentheses."
  }

  return null
}

export function validateSellerApplication(
  values: SellerApplicationValues
): SellerApplicationErrors {
  const errors: SellerApplicationErrors = {}

  const storeNameError = validateStoreName(values.storeName)
  if (storeNameError) errors.storeName = storeNameError

  const descriptionError = validateStoreDescription(values.storeDescription)
  if (descriptionError) errors.storeDescription = descriptionError

  const emailError = validateContactEmail(values.contactEmail)
  if (emailError) errors.contactEmail = emailError

  const phoneError = validateContactPhone(values.contactPhone)
  if (phoneError) errors.contactPhone = phoneError

  return errors
}

export function validateRejectionReason(value: string): string | null {
  const reason = value.trim()

  if (!reason) {
    return "Rejection reason is required."
  }

  if (reason.length > 500) {
    return "Rejection reason must be 500 characters or fewer."
  }

  return null
}
