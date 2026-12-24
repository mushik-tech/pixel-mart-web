import type { AccountStatus, UserRole } from "@/types/auth"

export interface AdminUser {
  id: string
  name: string
  email: string
  image: string | null
  emailVerified: boolean
  role: UserRole
  accountStatus: AccountStatus
  createdAt: string | null
  updatedAt: string | null
  blockedAt: string | null
  blockReason: string | null
}

export interface AdminUsersResponse {
  users: AdminUser[]
  total: number
  page: number
  pageSize: number
  activeAdminCount: number
}

export interface AdminUserResponse {
  user: AdminUser
}
