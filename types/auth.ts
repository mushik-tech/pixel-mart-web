/**
 * Shapes built from `Object.fromEntries(new FormData(form))` on the auth forms.
 * They mirror the fields the future Better Auth endpoints will receive.
 */
export interface LoginAuthInfo {
  email: string
  password: string
}

export interface RegisterAuthInfo {
  name: string
  email: string
  /** Direct image URL (Cloudinary or other https host); empty when omitted. */
  image: string
  password: string
}
