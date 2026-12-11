import type { Opportunity } from '@/domain/entities/opportunity'
import { OPPORTUNITY_STAGE } from '@/domain/enums/opportunity-stage'
import type { OpportunityStage } from '@/domain/enums/opportunity-stage'
import { BaseRepository } from './base.repository'

class OpportunityRepository extends BaseRepository<
  Opportunity,
  'opportunities'
> {
  constructor() {
    super('opportunities')
  }

  findByStage(stage: OpportunityStage): Opportunity[] {
    return this.getAll().filter(
      (opportunity) => opportunity.stage === stage,
    )
  }

  findByAssignedUser(userId: string): Opportunity[] {
    return this.getAll().filter(
      (opportunity) => opportunity.assignedToId === userId,
    )
  }

  findByCustomer(customerId: string): Opportunity[] {
    return this.getAll().filter(
      (opportunity) => opportunity.customerId === customerId,
    )
  }

  findOpenOpportunities(): Opportunity[] {
    return this.getAll().filter(
      (opportunity) =>
        opportunity.stage !== OPPORTUNITY_STAGE.WON &&
        opportunity.stage !== OPPORTUNITY_STAGE.LOST,
    )
  }

  getPipelineValue(): number {
    return this.findOpenOpportunities().reduce(
      (total, opportunity) => total + opportunity.estimatedValue,
      0,
    )
  }
}

export const opportunityRepository = new OpportunityRepository()
