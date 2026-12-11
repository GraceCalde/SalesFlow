import type { QuoteItem } from '@/domain/entities/quote-item'
import { BaseRepository } from './base.repository'

class QuoteItemRepository extends BaseRepository<
  QuoteItem,
  'quoteItems'
> {
  constructor() {
    super('quoteItems')
  }

  findByQuote(quoteId: string): QuoteItem[] {
    return this.getAll().filter(
      (item) => item.quoteId === quoteId,
    )
  }

  findByProduct(productId: string): QuoteItem[] {
    return this.getAll().filter(
      (item) => item.productId === productId,
    )
  }

  getQuoteSubtotal(quoteId: string): number {
    return this.findByQuote(quoteId).reduce(
      (total, item) => total + item.quantity * item.unitPrice,
      0,
    )
  }

  deleteByQuote(quoteId: string): void {
    const databaseItems = this.getAll()
    const itemsToDelete = databaseItems.filter(
      (item) => item.quoteId === quoteId,
    )

    itemsToDelete.forEach((item) => this.delete(item.id))
  }
}

export const quoteItemRepository = new QuoteItemRepository()
