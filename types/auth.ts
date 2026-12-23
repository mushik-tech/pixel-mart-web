export type UserRole = "buyer" | "seller" | "admin"
export type AccountStatus = "active" | "blocked" | "deleted"

/** Authenticated user resolved from Better Auth (session cookie or bearer JWT). */
export interface AuthUser {
  id: string
  name: string
  email: string
  image: string | null
  role: UserRole
  accountStatus: AccountStatus
  emailVerified: boolean
}

/**
 * Shapes built from `Object.fromEntries(new FormData(form))` on the auth forms.
 * They mirror the fields the Better Auth endpoints receive.
 */
export interface LoginAuthInfo {
  email: string
  password: string
}

export interface RegisterAuthInfo {
  name: string
  email: string
  /** Direct image URL (Cloudinary or other http(s) host); empty when omitted. */
  image: string
  password: string
}
