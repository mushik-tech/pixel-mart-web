export interface AuthRequestError {
  message?: string
  code?: string
  status?: number
}

type AuthErrorContext = "login" | "register" | "google"

const fallbackByContext: Record<AuthErrorContext, string> = {
  login: "Unable to log in. Please check your details and try again.",
  register: "Unable to create your account. Please try again.",
  google: "Google sign-in could not be started. Please try again.",
}

const messagesByCode: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Incorrect email or password. Please try again.",
  INVALID_EMAIL: "Enter a valid email address.",
  USER_ALREADY_EXISTS:
    "An account with this email already exists. Try logging in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists. Try logging in instead.",
  PASSWORD_TOO_SHORT: "Password must be at least 6 characters.",
  PASSWORD_TOO_LONG: "Password must be 128 characters or fewer.",
}

/** Maps Better Auth / network errors to user-facing copy for toasts. */
export function getAuthErrorMessage(
  error: AuthRequestError | null | undefined,
  context: AuthErrorContext
): string {
  const fallback = fallbackByContext[context]

  if (!error) {
    return fallback
  }

  const message = error.message?.trim() ?? ""

  if (
    error.status === 0 ||
    /failed to fetch|fetch failed|networkerror|network request failed/i.test(
      message
    )
  ) {
    return "Unable to reach the PixelMart server. Make sure the API is running and try again."
  }

  if (error.code && messagesByCode[error.code]) {
    return messagesByCode[error.code]
  }

  return message || fallback
}
