import type { LeadStatus } from '@/domain/enums/lead-status'

export interface Lead {
  id: string
  firstName: string
  lastName: string
  companyName?: string
  email: string
  phone: string
  source: string
  status: LeadStatus
  estimatedValue: number
  assignedToId: string
  convertedCustomerId?: string
  notes?: string
  createdAt: string
  updatedAt: string
}
