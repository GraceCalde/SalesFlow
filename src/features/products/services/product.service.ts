import { v4 as uuidv4 } from 'uuid'
import type { Product } from '@/domain/entities/product'
import { PRODUCT_STATUS } from '@/domain/entities/product'
import { createMoney } from '@/domain/value-objects/money'
import { productRepository } from '@/infrastructure/persistence/repositories/product.repository'

export interface CreateProductInput {
  name: string
  description?: string
  sku: string
  category: string
  price: number
  cost?: number
}

export type UpdateProductInput = CreateProductInput

function validateProductInput(input: CreateProductInput): void {
  if (!input.name.trim()) {
    throw new Error('El nombre del producto es obligatorio.')
  }

  if (input.name.trim().length > 120) {
    throw new Error('El nombre no puede superar los 120 caracteres.')
  }

  if (!input.sku.trim()) {
    throw new Error('El código SKU es obligatorio.')
  }

  if (input.sku.trim().length > 40) {
    throw new Error('El código SKU no puede superar los 40 caracteres.')
  }

  if (!input.category.trim()) {
    throw new Error('La categoría del producto es obligatoria.')
  }

  if (input.category.trim().length > 60) {
    throw new Error('La categoría no puede superar los 60 caracteres.')
  }

  if (input.description && input.description.trim().length > 500) {
    throw new Error('La descripción no puede superar los 500 caracteres.')
  }

  createMoney(input.price)

  if (input.cost !== undefined) {
    createMoney(input.cost)
  }
}

function validateProductStatus(status: Product['status']): void {
  const validStatuses = Object.values(PRODUCT_STATUS)

  if (!validStatuses.includes(status)) {
    throw new Error('El estado del producto no es válido.')
  }
}

function validateUniqueSku(sku: string, currentProductId?: string): void {
  const existingProduct = productRepository.findBySku(sku.trim())

  if (existingProduct && existingProduct.id !== currentProductId) {
    throw new Error('Ya existe un producto registrado con ese código SKU.')
  }
}

export function getProducts(search = ''): Product[] {
  const normalizedSearch = search.trim().toLowerCase()
  const products = productRepository.getAll()

  if (!normalizedSearch) {
    return products
  }

  return products.filter(
    (product) =>
      product.name.toLowerCase().includes(normalizedSearch) ||
      product.sku.toLowerCase().includes(normalizedSearch) ||
      product.category.toLowerCase().includes(normalizedSearch) ||
      product.description?.toLowerCase().includes(normalizedSearch),
  )
}

export function getProductById(id: string): Product | undefined {
  return productRepository.getById(id)
}

export function getActiveProducts(): Product[] {
  return productRepository.findActiveProducts()
}

export function getProductsByCategory(category: string): Product[] {
  return productRepository.findByCategory(category)
}

export function getProductsByStatus(
  status: Product['status'],
): Product[] {
  validateProductStatus(status)
  return productRepository.findByStatus(status)
}

export function getProductCategories(): string[] {
  return [
    ...new Set(
      productRepository
        .getAll()
        .map((product) => product.category.trim())
        .filter(Boolean),
    ),
  ].sort((a, b) => a.localeCompare(b, 'es'))
}

export function createProduct(input: CreateProductInput): Product {
  validateProductInput(input)

  const normalizedSku = input.sku.trim().toUpperCase()
  validateUniqueSku(normalizedSku)

  const now = new Date().toISOString()

  const product: Product = {
    id: uuidv4(),
    name: input.name.trim(),
    description: input.description?.trim() || undefined,
    sku: normalizedSku,
    category: input.category.trim(),
    price: createMoney(input.price),
    cost:
      input.cost !== undefined
        ? createMoney(input.cost)
        : undefined,
    status: PRODUCT_STATUS.ACTIVE,
    createdAt: now,
    updatedAt: now,
  }

  return productRepository.create(product)
}

export function updateProduct(
  id: string,
  input: UpdateProductInput,
): Product {
  validateProductInput(input)

  const existingProduct = productRepository.getById(id)

  if (!existingProduct) {
    throw new Error('No se encontró el producto que deseas actualizar.')
  }

  const normalizedSku = input.sku.trim().toUpperCase()
  validateUniqueSku(normalizedSku, id)

  return productRepository.update(id, {
    name: input.name.trim(),
    description: input.description?.trim() || undefined,
    sku: normalizedSku,
    category: input.category.trim(),
    price: createMoney(input.price),
    cost:
      input.cost !== undefined
        ? createMoney(input.cost)
        : undefined,
    updatedAt: new Date().toISOString(),
  })
}

export function updateProductStatus(
  id: string,
  status: Product['status'],
): Product {
  const existingProduct = productRepository.getById(id)

  if (!existingProduct) {
    throw new Error('No se encontró el producto que deseas actualizar.')
  }

  validateProductStatus(status)

  if (existingProduct.status === status) {
    return existingProduct
  }

  return productRepository.update(id, {
    status,
    updatedAt: new Date().toISOString(),
  })
}
