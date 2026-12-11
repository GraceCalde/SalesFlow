import type { ActivityStatus } from '@/domain/enums/activity-status'
import type { ActivityType } from '@/domain/enums/activity-type'

export interface Activity {
  id: string
  title: string
  description?: string
  type: ActivityType
  status: ActivityStatus
  assignedToId: string
  customerId?: string
  leadId?: string
  opportunityId?: string
  dueDate: string
  completedAt?: string
  createdAt: string
  updatedAt: string
}
