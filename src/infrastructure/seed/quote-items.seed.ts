import type { QuoteItem } from '@/domain/entities/quote-item'

const TAX_RATE = 0.12

function createQuoteItem(
  id: string,
  quoteId: string,
  productId: string,
  productName: string,
  quantity: number,
  unitPrice: number,
): QuoteItem {
  const subtotal = quantity * unitPrice
  const taxAmount = Math.round(subtotal * TAX_RATE)

  return {
    id,
    quoteId,
    productId,
    productName,
    quantity,
    unitPrice,
    subtotal,
    taxRate: TAX_RATE,
    taxAmount,
    total: subtotal + taxAmount,
  }
}

export const QUOTE_ITEMS_SEED: QuoteItem[] = [
  // Cotización 001: subtotal Q5,750.00
  createQuoteItem(
    'quote-item-001',
    'quote-001',
    'product-001',
    'Licencia CRM Empresarial',
    2,
    125000,
  ),
  createQuoteItem(
    'quote-item-002',
    'quote-001',
    'product-003',
    'Implementación de Sistema',
    1,
    325000,
  ),

  // Cotización 002: subtotal Q9,000.00
  createQuoteItem(
    'quote-item-003',
    'quote-002',
    'product-002',
    'Consultoría Comercial',
    2,
    250000,
  ),
  createQuoteItem(
    'quote-item-004',
    'quote-002',
    'product-003',
    'Implementación de Sistema',
    1,
    400000,
  ),

  // Cotización 003: subtotal Q3,500.00
  createQuoteItem(
    'quote-item-005',
    'quote-003',
    'product-004',
    'Capacitación de Personal',
    2,
    175000,
  ),

  // Cotización 004: subtotal Q4,250.00
  createQuoteItem(
    'quote-item-006',
    'quote-004',
    'product-005',
    'Soporte Técnico Premium',
    2,
    85000,
  ),
  createQuoteItem(
    'quote-item-007',
    'quote-004',
    'product-002',
    'Consultoría Comercial',
    1,
    255000,
  ),

  // Cotización 005: subtotal Q2,500.00
  createQuoteItem(
    'quote-item-008',
    'quote-005',
    'product-001',
    'Licencia CRM Empresarial',
    1,
    125000,
  ),
  createQuoteItem(
    'quote-item-009',
    'quote-005',
    'product-005',
    'Soporte Técnico Premium',
    1,
    85000,
  ),
  createQuoteItem(
    'quote-item-010',
    'quote-005',
    'product-006',
    'Licencia CRM Básica',
    1,
    40000,
  ),
]
