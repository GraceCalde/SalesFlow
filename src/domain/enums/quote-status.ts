export const QUOTE_STATUS = {
  DRAFT: 'draft',
  SENT: 'sent',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  EXPIRED: 'expired',
} as const

export type QuoteStatus =
  (typeof QUOTE_STATUS)[keyof typeof QUOTE_STATUS]
