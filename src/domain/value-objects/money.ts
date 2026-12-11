import { BUSINESS_CONFIG } from '@/config/business'

export type Money = number

export function createMoney(amount: number): Money {
  if (!Number.isFinite(amount) || !Number.isSafeInteger(amount)) {
    throw new Error('El importe debe ser un entero válido en centavos.')
  }

  if (amount < 0) {
    throw new Error('El importe no puede ser negativo.')
  }

  return amount
}

export function calculateTax(amount: Money): Money {
  return Math.round(amount * BUSINESS_CONFIG.TAX_RATE)
}

export function calculateTotalWithTax(amount: Money): Money {
  return amount + calculateTax(amount)
}

export function formatMoney(amount: Money): string {
  return new Intl.NumberFormat(BUSINESS_CONFIG.LOCALE, {
    style: 'currency',
    currency: BUSINESS_CONFIG.CURRENCY,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount / 100)
}
