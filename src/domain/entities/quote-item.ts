export interface QuoteItem {
  id: string
  quoteId: string
  productId?: string
  productName: string
  description?: string
  quantity: number
  unitPrice: number
  subtotal: number
  taxRate: number
  taxAmount: number
  total: number
}
