import type { OpportunityStage } from '@/domain/enums/opportunity-stage'

export interface Opportunity {
  id: string
  title: string
  description?: string
  customerId: string
  assignedToId: string
  stage: OpportunityStage
  estimatedValue: number
  probability: number
  expectedCloseDate: string
  lostReason?: string
  createdAt: string
  updatedAt: string
}
