import type { QuoteStatus } from '@/domain/enums/quote-status'

export interface Quote {
  id: string
  quoteNumber: string
  customerId: string
  opportunityId?: string
  createdById: string
  status: QuoteStatus
  subtotal: number
  taxRate: number
  taxAmount: number
  total: number
  validUntil: string
  notes?: string
  createdAt: string
  updatedAt: string
}
