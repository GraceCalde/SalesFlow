import type { Activity } from '@/domain/entities/activity'
import { ACTIVITY_STATUS } from '@/domain/enums/activity-status'
import type { ActivityStatus } from '@/domain/enums/activity-status'
import type { ActivityType } from '@/domain/enums/activity-type'
import { BaseRepository } from './base.repository'

class ActivityRepository extends BaseRepository<Activity, 'activities'> {
  constructor() {
    super('activities')
  }

  findByStatus(status: ActivityStatus): Activity[] {
    return this.getAll().filter(
      (activity) => activity.status === status,
    )
  }

  findByType(type: ActivityType): Activity[] {
    return this.getAll().filter(
      (activity) => activity.type === type,
    )
  }

  findByAssignedUser(userId: string): Activity[] {
    return this.getAll().filter(
      (activity) => activity.assignedToId === userId,
    )
  }

  findByCustomer(customerId: string): Activity[] {
    return this.getAll().filter(
      (activity) => activity.customerId === customerId,
    )
  }

  findPendingActivities(): Activity[] {
    return this.getAll().filter(
      (activity) =>
        activity.status === ACTIVITY_STATUS.PENDING ||
        activity.status === ACTIVITY_STATUS.IN_PROGRESS,
    )
  }

  findOverdueActivities(referenceDate: Date = new Date()): Activity[] {
    const currentDate = referenceDate.getTime()

    return this.findPendingActivities().filter(
      (activity) => Date.parse(activity.dueDate) < currentDate,
    )
  }
}

export const activityRepository = new ActivityRepository()
