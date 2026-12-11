export const PRODUCT_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
} as const

export type ProductStatus =
  (typeof PRODUCT_STATUS)[keyof typeof PRODUCT_STATUS]

export interface Product {
  id: string
  name: string
  description?: string
  sku: string
  category: string
  price: number
  cost?: number
  status: ProductStatus
  createdAt: string
  updatedAt: string
}
