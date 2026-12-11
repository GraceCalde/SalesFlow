import { v4 as uuidv4 } from 'uuid'
import type { Quote } from '@/domain/entities/quote'
import type { QuoteItem } from '@/domain/entities/quote-item'
import { QUOTE_STATUS } from '@/domain/enums/quote-status'
import type { QuoteStatus } from '@/domain/enums/quote-status'
import { CUSTOMER_STATUS } from '@/domain/entities/customer'
import { PRODUCT_STATUS } from '@/domain/entities/product'
import { calculateQuote, isValidQuoteTaxRate } from '@/domain/rules/quote.rules'
import { BUSINESS_CONFIG } from '@/config/business'
import { customerRepository } from '@/infrastructure/persistence/repositories/customer.repository'
import { opportunityRepository } from '@/infrastructure/persistence/repositories/opportunity.repository'
import { productRepository } from '@/infrastructure/persistence/repositories/product.repository'
import { quoteRepository } from '@/infrastructure/persistence/repositories/quote.repository'
import { quoteItemRepository } from '@/infrastructure/persistence/repositories/quote-item.repository'
import { userRepository } from '@/infrastructure/persistence/repositories/user.repository'

export interface QuoteItemInput {
  productId: string
  quantity: number
  description?: string
}

export interface CreateQuoteInput {
  customerId: string
  opportunityId?: string
  createdById?: string
  validUntil: string
  notes?: string
  items: QuoteItemInput[]
}

export type UpdateQuoteInput = CreateQuoteInput

function validateQuoteStatus(status: QuoteStatus): void {
  if (!Object.values(QUOTE_STATUS).includes(status)) {
    throw new Error('El estado de la cotización no es válido.')
  }
}

function getActiveCustomer(customerId: string) {
  const customer = customerRepository.getById(customerId)

  if (!customer || customer.status !== CUSTOMER_STATUS.ACTIVE) {
    throw new Error('El cliente seleccionado no existe o está inactivo.')
  }

  return customer
}

function getCreatedById(requestedUserId?: string): string {
  const activeUsers = userRepository.findActiveUsers()

  if (requestedUserId) {
    const user = activeUsers.find(
      (activeUser) => activeUser.id === requestedUserId,
    )

    if (!user) {
      throw new Error('El responsable seleccionado no existe o está inactivo.')
    }

    return user.id
  }

  const user = activeUsers[0]

  if (!user) {
    throw new Error('No existe un usuario activo para crear la cotización.')
  }

  return user.id
}

function normalizeValidUntil(value: string): string {
  if (!value.trim()) {
    throw new Error('Debes indicar la fecha de vencimiento.')
  }

  const normalizedDate = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T23:59:59.999-06:00`
    : value

  const timestamp = Date.parse(normalizedDate)

  if (Number.isNaN(timestamp)) {
    throw new Error('La fecha de vencimiento no es válida.')
  }

  if (timestamp < Date.now()) {
    throw new Error('La fecha de vencimiento debe ser futura.')
  }

  return new Date(timestamp).toISOString()
}

function validateOpportunity(
  opportunityId: string | undefined,
  customerId: string,
): void {
  if (!opportunityId) {
    return
  }

  const opportunity = opportunityRepository.getById(opportunityId)

  if (!opportunity) {
    throw new Error('La oportunidad seleccionada no existe.')
  }

  if (opportunity.customerId !== customerId) {
    throw new Error(
      'La oportunidad seleccionada no pertenece al cliente indicado.',
    )
  }
}

function buildQuoteItems(
  quoteId: string,
  inputs: QuoteItemInput[],
): QuoteItem[] {
  if (!inputs.length) {
    throw new Error('La cotización debe incluir al menos un producto.')
  }

  const seenProducts = new Set<string>()

  return inputs.map((input) => {
    if (!input.productId.trim()) {
      throw new Error('Debes seleccionar un producto.')
    }

    if (!Number.isSafeInteger(input.quantity) || input.quantity <= 0) {
      throw new Error('La cantidad debe ser un entero mayor que cero.')
    }

    if (seenProducts.has(input.productId)) {
      throw new Error(
        'No puedes agregar el mismo producto dos veces. Actualiza su cantidad.',
      )
    }

    seenProducts.add(input.productId)

    const product = productRepository.getById(input.productId)

    if (!product || product.status !== PRODUCT_STATUS.ACTIVE) {
      throw new Error(
        'Uno de los productos seleccionados no existe o está inactivo.',
      )
    }

    const subtotal = product.price * input.quantity

    if (!Number.isSafeInteger(subtotal)) {
      throw new Error('El subtotal de un artículo excede el importe permitido.')
    }

    const taxAmount = Math.round(
      subtotal * BUSINESS_CONFIG.TAX_RATE,
    )

    return {
      id: uuidv4(),
      quoteId,
      productId: product.id,
      productName: product.name,
      description: input.description?.trim() || product.description,
      quantity: input.quantity,
      unitPrice: product.price,
      subtotal,
      taxRate: BUSINESS_CONFIG.TAX_RATE,
      taxAmount,
      total: subtotal + taxAmount,
    }
  })
}

function validateQuoteInput(input: CreateQuoteInput): void {
  if (!input.customerId.trim()) {
    throw new Error('Debes seleccionar un cliente.')
  }

  if (input.notes && input.notes.trim().length > 1000) {
    throw new Error('Las notas no pueden superar los 1000 caracteres.')
  }

  if (!isValidQuoteTaxRate(BUSINESS_CONFIG.TAX_RATE)) {
    throw new Error('La tasa de IVA configurada no es válida.')
  }

  normalizeValidUntil(input.validUntil)
}

function generateQuoteNumber(): string {
  const year = new Date().getFullYear()
  const prefix = `COT-${year}-`

  const highestNumber = quoteRepository
    .getAll()
    .filter((quote) => quote.quoteNumber.startsWith(prefix))
    .reduce((highest, quote) => {
      const sequence = Number(quote.quoteNumber.slice(prefix.length))

      return Number.isInteger(sequence)
        ? Math.max(highest, sequence)
        : highest
    }, 0)

  return `${prefix}${String(highestNumber + 1).padStart(3, '0')}`
}

function persistQuoteItems(items: QuoteItem[]): void {
  items.forEach((item) => quoteItemRepository.create(item))
}

function restoreQuoteItems(
  quoteId: string,
  previousItems: QuoteItem[],
): void {
  quoteItemRepository.deleteByQuote(quoteId)
  persistQuoteItems(previousItems)
}

function expireOutdatedQuotes(): void {
  const expiredQuotes = quoteRepository.findExpiredQuotes()

  expiredQuotes.forEach((quote) => {
    quoteRepository.update(quote.id, {
      status: QUOTE_STATUS.EXPIRED,
      updatedAt: new Date().toISOString(),
    })
  })
}

export function getQuotes(search = ''): Quote[] {
  expireOutdatedQuotes()

  const normalizedSearch = search.trim().toLowerCase()
  const quotes = quoteRepository.getAll()

  if (!normalizedSearch) {
    return quotes.sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    )
  }

  return quotes
    .filter((quote) => {
      const customer = customerRepository.getById(quote.customerId)
      const customerName = customer
        ? `${customer.firstName} ${customer.lastName} ${customer.companyName ?? ''}`
        : ''

      return (
        quote.quoteNumber.toLowerCase().includes(normalizedSearch) ||
        customerName.toLowerCase().includes(normalizedSearch) ||
        quote.notes?.toLowerCase().includes(normalizedSearch)
      )
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function getQuoteById(id: string): Quote | undefined {
  expireOutdatedQuotes()
  return quoteRepository.getById(id)
}

export function getQuoteItems(quoteId: string): QuoteItem[] {
  return quoteItemRepository.findByQuote(quoteId)
}

export function getQuoteDetails(
  quoteId: string,
): { quote: Quote; items: QuoteItem[] } | undefined {
  const quote = getQuoteById(quoteId)

  if (!quote) {
    return undefined
  }

  return {
    quote,
    items: getQuoteItems(quoteId),
  }
}

export function getQuotesByStatus(status: QuoteStatus): Quote[] {
  validateQuoteStatus(status)
  expireOutdatedQuotes()
  return quoteRepository.findByStatus(status)
}

export function getQuotesByCustomer(customerId: string): Quote[] {
  expireOutdatedQuotes()
  return quoteRepository.findByCustomer(customerId)
}

export function getAcceptedQuoteRevenue(): number {
  expireOutdatedQuotes()
  return quoteRepository.getAcceptedRevenue()
}

export function createQuote(input: CreateQuoteInput): Quote {
  validateQuoteInput(input)
  getActiveCustomer(input.customerId)
  validateOpportunity(input.opportunityId, input.customerId)

  const quoteId = uuidv4()
  const items = buildQuoteItems(quoteId, input.items)
  const calculation = calculateQuote(items)
  const now = new Date().toISOString()

  const quote: Quote = {
    id: quoteId,
    quoteNumber: generateQuoteNumber(),
    customerId: input.customerId,
    opportunityId: input.opportunityId || undefined,
    createdById: getCreatedById(input.createdById),
    status: QUOTE_STATUS.DRAFT,
    subtotal: calculation.subtotal,
    taxRate: BUSINESS_CONFIG.TAX_RATE,
    taxAmount: calculation.taxAmount,
    total: calculation.total,
    validUntil: normalizeValidUntil(input.validUntil),
    notes: input.notes?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  }

  quoteRepository.create(quote)

  try {
    persistQuoteItems(items)
  } catch (error) {
    quoteItemRepository.deleteByQuote(quote.id)
    quoteRepository.delete(quote.id)
    throw error
  }

  return quote
}

export function updateQuote(
  id: string,
  input: UpdateQuoteInput,
): Quote {
  validateQuoteInput(input)

  const existingQuote = quoteRepository.getById(id)

  if (!existingQuote) {
    throw new Error('No se encontró la cotización que deseas actualizar.')
  }

  if (existingQuote.status !== QUOTE_STATUS.DRAFT) {
    throw new Error('Solo puedes editar cotizaciones en estado borrador.')
  }

  getActiveCustomer(input.customerId)
  validateOpportunity(input.opportunityId, input.customerId)

  const newItems = buildQuoteItems(id, input.items)
  const calculation = calculateQuote(newItems)
  const previousItems = quoteItemRepository.findByQuote(id)

  try {
    quoteItemRepository.deleteByQuote(id)
    persistQuoteItems(newItems)

    return quoteRepository.update(id, {
      customerId: input.customerId,
      opportunityId: input.opportunityId || undefined,
      createdById: getCreatedById(input.createdById),
      subtotal: calculation.subtotal,
      taxRate: BUSINESS_CONFIG.TAX_RATE,
      taxAmount: calculation.taxAmount,
      total: calculation.total,
      validUntil: normalizeValidUntil(input.validUntil),
      notes: input.notes?.trim() || undefined,
      updatedAt: new Date().toISOString(),
    })
  } catch (error) {
    restoreQuoteItems(id, previousItems)
    throw error
  }
}

export function updateQuoteStatus(
  id: string,
  nextStatus: QuoteStatus,
): Quote {
  expireOutdatedQuotes()

  const quote = quoteRepository.getById(id)

  if (!quote) {
    throw new Error('No se encontró la cotización que deseas actualizar.')
  }

  validateQuoteStatus(nextStatus)

  if (quote.status === nextStatus) {
    return quote
  }

  const allowedTransitions: Record<QuoteStatus, QuoteStatus[]> = {
    [QUOTE_STATUS.DRAFT]: [QUOTE_STATUS.SENT],
    [QUOTE_STATUS.SENT]: [
      QUOTE_STATUS.ACCEPTED,
      QUOTE_STATUS.REJECTED,
    ],
    [QUOTE_STATUS.ACCEPTED]: [],
    [QUOTE_STATUS.REJECTED]: [],
    [QUOTE_STATUS.EXPIRED]: [],
  }

  if (!allowedTransitions[quote.status].includes(nextStatus)) {
    throw new Error(
      'La transición solicitada no está permitida para esta cotización.',
    )
  }

  return quoteRepository.update(id, {
    status: nextStatus,
    updatedAt: new Date().toISOString(),
  })
}
