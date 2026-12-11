export const OPPORTUNITY_STAGE = {
  PROSPECTING: 'prospecting',
  QUALIFICATION: 'qualification',
  PROPOSAL: 'proposal',
  NEGOTIATION: 'negotiation',
  WON: 'won',
  LOST: 'lost',
} as const

export type OpportunityStage =
  (typeof OPPORTUNITY_STAGE)[keyof typeof OPPORTUNITY_STAGE]
