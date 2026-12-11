import { OPPORTUNITY_STAGE } from '@/domain/enums/opportunity-stage'
import type { OpportunityStage } from '@/domain/enums/opportunity-stage'

const ALLOWED_TRANSITIONS: Record<OpportunityStage, OpportunityStage[]> = {
  [OPPORTUNITY_STAGE.PROSPECTING]: [
    OPPORTUNITY_STAGE.QUALIFICATION,
    OPPORTUNITY_STAGE.LOST,
  ],
  [OPPORTUNITY_STAGE.QUALIFICATION]: [
    OPPORTUNITY_STAGE.PROPOSAL,
    OPPORTUNITY_STAGE.LOST,
  ],
  [OPPORTUNITY_STAGE.PROPOSAL]: [
    OPPORTUNITY_STAGE.NEGOTIATION,
    OPPORTUNITY_STAGE.LOST,
  ],
  [OPPORTUNITY_STAGE.NEGOTIATION]: [
    OPPORTUNITY_STAGE.WON,
    OPPORTUNITY_STAGE.LOST,
  ],
  [OPPORTUNITY_STAGE.WON]: [],
  [OPPORTUNITY_STAGE.LOST]: [],
}

export function isValidProbability(probability: number): boolean {
  return (
    Number.isFinite(probability) &&
    probability >= 0 &&
    probability <= 100
  )
}

export function canTransitionOpportunity(
  currentStage: OpportunityStage,
  nextStage: OpportunityStage,
): boolean {
  if (currentStage === nextStage) {
    return true
  }

  return ALLOWED_TRANSITIONS[currentStage].includes(nextStage)
}
