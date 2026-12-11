import type { Activity } from '@/domain/entities/activity'
import { ACTIVITY_STATUS } from '@/domain/enums/activity-status'

export function hasExactlyOneRelatedEntity(activity: Activity): boolean {
  const relatedEntities = [
    activity.customerId,
    activity.leadId,
    activity.opportunityId,
  ]

  return relatedEntities.filter(Boolean).length === 1
}

export function isValidActivity(activity: Activity): boolean {
  if (!activity.title.trim()) {
    return false
  }

  if (!activity.assignedToId.trim()) {
    return false
  }

  if (!activity.dueDate || Number.isNaN(Date.parse(activity.dueDate))) {
    return false
  }

  if (!hasExactlyOneRelatedEntity(activity)) {
    return false
  }

  if (
    activity.status === ACTIVITY_STATUS.COMPLETED &&
    !activity.completedAt
  ) {
    return false
  }

  return true
}
