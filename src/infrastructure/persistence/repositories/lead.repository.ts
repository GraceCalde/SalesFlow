import type { Lead } from '@/domain/entities/lead'
import type { LeadStatus } from '@/domain/enums/lead-status'
import { BaseRepository } from './base.repository'

class LeadRepository extends BaseRepository<Lead, 'leads'> {
  constructor() {
    super('leads')
  }

  findByEmail(email: string): Lead | undefined {
    return this.getAll().find(
      (lead) => lead.email.toLowerCase() === email.toLowerCase(),
    )
  }

  findByStatus(status: LeadStatus): Lead[] {
    return this.getAll().filter((lead) => lead.status === status)
  }

  findByAssignedUser(userId: string): Lead[] {
    return this.getAll().filter((lead) => lead.assignedToId === userId)
  }

  search(query: string): Lead[] {
    const normalizedQuery = query.trim().toLowerCase()

    if (!normalizedQuery) {
      return this.getAll()
    }

    return this.getAll().filter((lead) => {
      const fullName = `${lead.firstName} ${lead.lastName}`

      return (
        fullName.toLowerCase().includes(normalizedQuery) ||
        lead.email.toLowerCase().includes(normalizedQuery) ||
        lead.companyName?.toLowerCase().includes(normalizedQuery) ||
        lead.source.toLowerCase().includes(normalizedQuery)
      )
    })
  }
}

export const leadRepository = new LeadRepository()
