export type SellerApplicationStatus = "pending" | "approved" | "rejected"

export interface SellerApplication {
  id: string
  storeName: string
  storeDescription: string
  contactEmail: string | null
  contactPhone: string | null
  status: SellerApplicationStatus
  submittedAt: string | null
  reviewedAt: string | null
  decisionReason: string | null
  createdAt: string | null
  updatedAt: string | null
}

export interface SellerApplicationUserSummary {
  id: string
  name: string
  email: string
  image: string | null
}

export interface AdminSellerApplication extends SellerApplication {
  applicant: SellerApplicationUserSummary | null
  reviewedBy: SellerApplicationUserSummary | null
}

export interface SellerApplicationEnvelope {
  application: SellerApplication
}

export interface MySellerApplicationsData {
  application: SellerApplication | null
  applications: SellerApplication[]
}

export interface AdminSellerApplicationsData {
  applications: AdminSellerApplication[]
  total: number
  page: number
  pageSize: number
}

export interface AdminSellerApplicationEnvelope {
  application: AdminSellerApplication
}
