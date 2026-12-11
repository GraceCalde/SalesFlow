import type { Quote } from '@/domain/entities/quote'
import { QUOTE_STATUS } from '@/domain/enums/quote-status'
import type { QuoteStatus } from '@/domain/enums/quote-status'
import { BaseRepository } from './base.repository'

class QuoteRepository extends BaseRepository<Quote, 'quotes'> {
  constructor() {
    super('quotes')
  }

  findByStatus(status: QuoteStatus): Quote[] {
    return this.getAll().filter((quote) => quote.status === status)
  }

  findByCustomer(customerId: string): Quote[] {
    return this.getAll().filter(
      (quote) => quote.customerId === customerId,
    )
  }

  findByCreator(userId: string): Quote[] {
    return this.getAll().filter(
      (quote) => quote.createdById === userId,
    )
  }

  findExpiredQuotes(referenceDate: Date = new Date()): Quote[] {
    const currentDate = referenceDate.getTime()

    return this.getAll().filter(
      (quote) =>
        quote.status !== QUOTE_STATUS.ACCEPTED &&
        quote.status !== QUOTE_STATUS.REJECTED &&
        quote.status !== QUOTE_STATUS.EXPIRED &&
        Date.parse(quote.validUntil) < currentDate,
    )
  }

  getAcceptedRevenue(): number {
    return this.findByStatus(QUOTE_STATUS.ACCEPTED).reduce(
      (total, quote) => total + quote.total,
      0,
    )
  }
}

export const quoteRepository = new QuoteRepository()
