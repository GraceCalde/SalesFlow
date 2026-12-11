import { getActiveCustomers } from '@/features/customers/services/customer.service'
import { LEAD_STATUS } from '@/domain/enums/lead-status'
import { leadRepository } from '@/infrastructure/persistence/repositories/lead.repository'
import { opportunityRepository } from '@/infrastructure/persistence/repositories/opportunity.repository'
import { userRepository } from '@/infrastructure/persistence/repositories/user.repository'

export function getActivityFormOptions() {
  return {
    customers: getActiveCustomers(),
    leads: leadRepository
      .getAll()
      .filter((lead) => lead.status !== LEAD_STATUS.CONVERTED),
    opportunities: opportunityRepository.getAll(),
    users: userRepository.findActiveUsers(),
  }
}
