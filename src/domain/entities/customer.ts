export const CUSTOMER_TYPE = {
  INDIVIDUAL: 'individual',
  COMPANY: 'company',
} as const

export type CustomerType =
  (typeof CUSTOMER_TYPE)[keyof typeof CUSTOMER_TYPE]

export const CUSTOMER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
} as const

export type CustomerStatus =
  (typeof CUSTOMER_STATUS)[keyof typeof CUSTOMER_STATUS]

export interface Customer {
  id: string
  type: CustomerType
  firstName: string
  lastName: string
  companyName?: string
  email: string
  phone: string
  taxId?: string
  address?: string
  city?: string
  notes?: string
  assignedToId: string
  status: CustomerStatus
  createdAt: string
  updatedAt: string
}
