import type { QuoteItem } from '@/domain/entities/quote-item'
import { BUSINESS_CONFIG } from '@/config/business'
import { calculateTax } from '@/domain/value-objects/money'

export interface QuoteCalculation {
  subtotal: number
  taxAmount: number
  total: number
}

export function calculateQuote(
  items: QuoteItem[],
): QuoteCalculation {
  if (items.length === 0) {
    throw new Error('La cotización debe incluir al menos un producto.')
  }

  const subtotal = items.reduce((total, item) => {
    if (!Number.isSafeInteger(item.quantity) || item.quantity <= 0) {
      throw new Error('La cantidad debe ser un entero mayor que cero.')
    }

    if (!Number.isSafeInteger(item.unitPrice) || item.unitPrice < 0) {
      throw new Error('El precio unitario no es válido.')
    }

    return total + item.quantity * item.unitPrice
  }, 0)

  if (!Number.isSafeInteger(subtotal)) {
    throw new Error('El subtotal excede el importe permitido.')
  }

  const taxAmount = calculateTax(subtotal)

  return {
    subtotal,
    taxAmount,
    total: subtotal + taxAmount,
  }
}

export function isValidQuoteTaxRate(taxRate: number): boolean {
  return taxRate === BUSINESS_CONFIG.TAX_RATE
}
