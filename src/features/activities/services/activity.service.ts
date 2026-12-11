import { v4 as uuidv4 } from 'uuid'
import type { Activity } from '@/domain/entities/activity'
import { ACTIVITY_STATUS } from '@/domain/enums/activity-status'
import type { ActivityStatus } from '@/domain/enums/activity-status'
import { ACTIVITY_TYPE } from '@/domain/enums/activity-type'
import type { ActivityType } from '@/domain/enums/activity-type'
import { hasExactlyOneRelatedEntity } from '@/domain/rules/activity.rules'
import { activityRepository } from '@/infrastructure/persistence/repositories/activity.repository'
import { customerRepository } from '@/infrastructure/persistence/repositories/customer.repository'
import { leadRepository } from '@/infrastructure/persistence/repositories/lead.repository'
import { opportunityRepository } from '@/infrastructure/persistence/repositories/opportunity.repository'
import { userRepository } from '@/infrastructure/persistence/repositories/user.repository'

export interface CreateActivityInput {
  title: string
  description?: string
  type: ActivityType
  assignedToId?: string
  customerId?: string
  leadId?: string
  opportunityId?: string
  dueDate: string
}

export type UpdateActivityInput = CreateActivityInput

function validateActivityType(type: ActivityType): void {
  const validTypes = Object.values(ACTIVITY_TYPE) as ActivityType[]

  if (!validTypes.includes(type)) {
    throw new Error('El tipo de actividad no es válido.')
  }
}

function validateActivityStatus(status: ActivityStatus): void {
  const validStatuses = Object.values(ACTIVITY_STATUS) as ActivityStatus[]

  if (!validStatuses.includes(status)) {
    throw new Error('El estado de la actividad no es válido.')
  }
}

function validateActivityInput(input: CreateActivityInput): void {
  if (!input.title.trim()) {
    throw new Error('El título de la actividad es obligatorio.')
  }

  if (input.title.trim().length > 120) {
    throw new Error('El título no puede superar los 120 caracteres.')
  }

  if ((input.description?.trim().length ?? 0) > 500) {
    throw new Error('La descripción no puede superar los 500 caracteres.')
  }

  if (!input.dueDate || Number.isNaN(Date.parse(input.dueDate))) {
    throw new Error('Debes ingresar una fecha límite válida.')
  }

  validateActivityType(input.type)

  const activity = {
    ...input,
    id: '',
    status: ACTIVITY_STATUS.PENDING,
    assignedToId: input.assignedToId ?? '',
    dueDate: input.dueDate,
    createdAt: '',
    updatedAt: '',
  } satisfies Activity

  if (!hasExactlyOneRelatedEntity(activity)) {
    throw new Error(
      'La actividad debe estar relacionada con exactamente un cliente, lead u oportunidad.',
    )
  }
}

function getAssignedUserId(requestedUserId?: string): string {
  const activeUsers = userRepository.findActiveUsers()

  if (requestedUserId) {
    const requestedUser = activeUsers.find(
      (user) => user.id === requestedUserId,
    )

    if (!requestedUser) {
      throw new Error(
        'El responsable seleccionado no existe o está inactivo.',
      )
    }

    return requestedUser.id
  }

  const assignedUser = activeUsers[0]

  if (!assignedUser) {
    throw new Error(
      'No existe un usuario activo para asignar la actividad.',
    )
  }

  return assignedUser.id
}

function validateRelatedEntity(input: CreateActivityInput): void {
  if (input.customerId && !customerRepository.getById(input.customerId)) {
    throw new Error('El cliente seleccionado no existe.')
  }

  if (input.leadId && !leadRepository.getById(input.leadId)) {
    throw new Error('El lead seleccionado no existe.')
  }

  if (
    input.opportunityId &&
    !opportunityRepository.getById(input.opportunityId)
  ) {
    throw new Error('La oportunidad seleccionada no existe.')
  }
}

function ensureActivityIsOpen(activity: Activity): void {
  if (
    activity.status === ACTIVITY_STATUS.COMPLETED ||
    activity.status === ACTIVITY_STATUS.CANCELLED
  ) {
    throw new Error(
      'No puedes modificar una actividad completada o cancelada.',
    )
  }
}

export function getActivities(search = ''): Activity[] {
  const normalizedSearch = search.trim().toLowerCase()
  const activities = activityRepository.getAll()

  if (!normalizedSearch) {
    return activities
  }

  return activities.filter((activity) => {
    const assignedUser = userRepository.getById(activity.assignedToId)
    const customer = activity.customerId
      ? customerRepository.getById(activity.customerId)
      : undefined
    const lead = activity.leadId
      ? leadRepository.getById(activity.leadId)
      : undefined
    const opportunity = activity.opportunityId
      ? opportunityRepository.getById(activity.opportunityId)
      : undefined

    const assignedUserName = assignedUser
      ? `${assignedUser.firstName} ${assignedUser.lastName}`
      : ''

    const relatedEntityName =
      customer?.companyName ||
      (customer ? `${customer.firstName} ${customer.lastName}` : '') ||
      (lead ? `${lead.firstName} ${lead.lastName} ${lead.companyName ?? ''}` : '') ||
      opportunity?.title ||
      ''

    return (
      activity.title.toLowerCase().includes(normalizedSearch) ||
      activity.description?.toLowerCase().includes(normalizedSearch) ||
      assignedUserName.toLowerCase().includes(normalizedSearch) ||
      relatedEntityName.toLowerCase().includes(normalizedSearch)
    )
  })
}

export function getActivityById(id: string): Activity | undefined {
  return activityRepository.getById(id)
}

export function getActivitiesByStatus(status: ActivityStatus): Activity[] {
  validateActivityStatus(status)
  return activityRepository.findByStatus(status)
}

export function getActivitiesByType(type: ActivityType): Activity[] {
  validateActivityType(type)
  return activityRepository.findByType(type)
}

export function getActivitiesByAssignedUser(userId: string): Activity[] {
  return activityRepository.findByAssignedUser(userId)
}

export function getActivitiesByCustomer(customerId: string): Activity[] {
  return activityRepository.findByCustomer(customerId)
}

export function getActivitiesByLead(leadId: string): Activity[] {
  return activityRepository.getAll().filter(
    (activity) => activity.leadId === leadId,
  )
}

export function getActivitiesByOpportunity(
  opportunityId: string,
): Activity[] {
  return activityRepository.getAll().filter(
    (activity) => activity.opportunityId === opportunityId,
  )
}

export function getPendingActivities(): Activity[] {
  return activityRepository.findPendingActivities()
}

export function getOverdueActivities(
  referenceDate: Date = new Date(),
): Activity[] {
  return activityRepository.findOverdueActivities(referenceDate)
}

export function createActivity(input: CreateActivityInput): Activity {
  validateActivityInput(input)
  validateRelatedEntity(input)

  const now = new Date().toISOString()

  const activity: Activity = {
    id: uuidv4(),
    title: input.title.trim(),
    description: input.description?.trim() || undefined,
    type: input.type,
    status: ACTIVITY_STATUS.PENDING,
    assignedToId: getAssignedUserId(input.assignedToId),
    customerId: input.customerId || undefined,
    leadId: input.leadId || undefined,
    opportunityId: input.opportunityId || undefined,
    dueDate: input.dueDate,
    createdAt: now,
    updatedAt: now,
  }

  return activityRepository.create(activity)
}

export function updateActivity(
  id: string,
  input: UpdateActivityInput,
): Activity {
  validateActivityInput(input)
  validateRelatedEntity(input)

  const existingActivity = activityRepository.getById(id)

  if (!existingActivity) {
    throw new Error('No se encontró la actividad que deseas actualizar.')
  }

  ensureActivityIsOpen(existingActivity)

  return activityRepository.update(id, {
    title: input.title.trim(),
    description: input.description?.trim() || undefined,
    type: input.type,
    assignedToId: getAssignedUserId(input.assignedToId),
    customerId: input.customerId || undefined,
    leadId: input.leadId || undefined,
    opportunityId: input.opportunityId || undefined,
    dueDate: input.dueDate,
    updatedAt: new Date().toISOString(),
  })
}

export function updateActivityStatus(
  id: string,
  status: ActivityStatus,
): Activity {
  const existingActivity = activityRepository.getById(id)

  if (!existingActivity) {
    throw new Error('No se encontró la actividad que deseas actualizar.')
  }

  validateActivityStatus(status)

  if (existingActivity.status === status) {
    return existingActivity
  }

  ensureActivityIsOpen(existingActivity)

  if (
    status === ACTIVITY_STATUS.PENDING &&
    existingActivity.status !== ACTIVITY_STATUS.IN_PROGRESS
  ) {
    throw new Error(
      'Solo puedes devolver a pendiente una actividad que esté en progreso.',
    )
  }

  const now = new Date().toISOString()

  return activityRepository.update(id, {
    status,
    completedAt:
      status === ACTIVITY_STATUS.COMPLETED ? now : undefined,
    updatedAt: now,
  })
}
