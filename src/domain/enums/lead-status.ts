export const LEAD_STATUS = {
  NEW: 'new',
  CONTACTED: 'contacted',
  QUALIFIED: 'qualified',
  UNQUALIFIED: 'unqualified',
  CONVERTED: 'converted',
} as const

export type LeadStatus =
  (typeof LEAD_STATUS)[keyof typeof LEAD_STATUS]
