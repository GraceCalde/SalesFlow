import type { Product } from '@/domain/entities/product'
import { PRODUCT_STATUS } from '@/domain/entities/product'
import type { ProductStatus } from '@/domain/entities/product'
import { BaseRepository } from './base.repository'

class ProductRepository extends BaseRepository<Product, 'products'> {
  constructor() {
    super('products')
  }

  findBySku(sku: string): Product | undefined {
    return this.getAll().find(
      (product) => product.sku.toLowerCase() === sku.toLowerCase(),
    )
  }

  findByCategory(category: string): Product[] {
    return this.getAll().filter(
      (product) =>
        product.category.toLowerCase() === category.toLowerCase(),
    )
  }

  findActiveProducts(): Product[] {
    return this.getAll().filter(
      (product) => product.status === PRODUCT_STATUS.ACTIVE,
    )
  }

  findByStatus(status: ProductStatus): Product[] {
    return this.getAll().filter((product) => product.status === status)
  }

  search(query: string): Product[] {
    const normalizedQuery = query.trim().toLowerCase()

    if (!normalizedQuery) {
      return this.getAll()
    }

    return this.getAll().filter(
      (product) =>
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.sku.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery),
    )
  }
}

export const productRepository = new ProductRepository()
