/**
 * Plain TypeScript validation for the login and register forms.
 *
 * This project does not use Zod or any other validation library. Each helper
 * returns a user-facing error message, or null when the value is valid, so it
 * can be plugged straight into react-hook-form's built-in `validate` rules.
 */

export interface LoginValues {
  email: string
  password: string
}

export interface RegisterValues {
  name: string
  email: string
  image: string
  password: string
}

// Pragmatic email check: one "@" with non-empty local/domain parts, a dotted
// domain and no whitespace.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

export function validateEmail(value: string): string | null {
  const email = value.trim()

  if (email.length === 0) {
    return "Email is required."
  }

  if (!EMAIL_PATTERN.test(email)) {
    return "Enter a valid email address."
  }

  return null
}

export function validateLoginPassword(value: string): string | null {
  return value.length === 0 ? "Password is required." : null
}

export function validateName(value: string): string | null {
  const name = value.trim()

  if (name.length < 2) {
    return "Name must be at least 2 characters."
  }

  if (name.length > 80) {
    return "Name must be 80 characters or fewer."
  }

  return null
}

export function validateImageUrl(value: string): string | null {
  const image = value.trim()

  if (image === "" || isHttpUrl(image)) {
    return null
  }

  return "Enter a valid http(s) image URL or leave it blank."
}

export function validatePassword(value: string): string | null {
  if (value.length < 6) {
    return "Password must be at least 6 characters."
  }

  if (!/[A-Z]/.test(value)) {
    return "Add at least one uppercase letter."
  }

  if (!/[a-z]/.test(value)) {
    return "Add at least one lowercase letter."
  }

  return null
}
