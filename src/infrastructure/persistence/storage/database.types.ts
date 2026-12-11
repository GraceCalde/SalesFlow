import type { User } from '@/domain/entities/user'
import type { Customer } from '@/domain/entities/customer'
import type { Lead } from '@/domain/entities/lead'
import type { Opportunity } from '@/domain/entities/opportunity'
import type { Activity } from '@/domain/entities/activity'
import type { Product } from '@/domain/entities/product'
import type { Quote } from '@/domain/entities/quote'
import type { QuoteItem } from '@/domain/entities/quote-item'

export interface SalesFlowData {
  users: User[]
  customers: Customer[]
  leads: Lead[]
  opportunities: Opportunity[]
  activities: Activity[]
  products: Product[]
  quotes: Quote[]
  quoteItems: QuoteItem[]
}

export interface SalesFlowDatabase {
  version: number
  data: SalesFlowData
}
