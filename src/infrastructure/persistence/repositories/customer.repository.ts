import type { Customer } from '@/domain/entities/customer'
import { CUSTOMER_STATUS } from '@/domain/entities/customer'
import { BaseRepository } from './base.repository'

class CustomerRepository extends BaseRepository<Customer, 'customers'> {
  constructor() {
    super('customers')
  }

  findByEmail(email: string): Customer | undefined {
    return this.getAll().find(
      (customer) => customer.email.toLowerCase() === email.toLowerCase(),
    )
  }

  findActiveCustomers(): Customer[] {
    return this.getAll().filter(
      (customer) => customer.status === CUSTOMER_STATUS.ACTIVE,
    )
  }

  findByAssignedUser(userId: string): Customer[] {
    return this.getAll().filter(
      (customer) => customer.assignedToId === userId,
    )
  }

  search(query: string): Customer[] {
    const normalizedQuery = query.trim().toLowerCase()

    if (!normalizedQuery) {
      return this.getAll()
    }

    return this.getAll().filter((customer) => {
      const fullName = `${customer.firstName} ${customer.lastName}`

      return (
        fullName.toLowerCase().includes(normalizedQuery) ||
        customer.email.toLowerCase().includes(normalizedQuery) ||
        customer.companyName?.toLowerCase().includes(normalizedQuery)
      )
    })
  }
}

export const customerRepository = new CustomerRepository()
