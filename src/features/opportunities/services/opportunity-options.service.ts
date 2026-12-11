import { getActiveCustomers } from '@/features/customers/services/customer.service'
import { userRepository } from '@/infrastructure/persistence/repositories/user.repository'

export function getOpportunityFormOptions() {
  return {
    customers: getActiveCustomers(),
    users: userRepository.findActiveUsers(),
  }
}
