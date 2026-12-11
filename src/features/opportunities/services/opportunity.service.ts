import { v4 as uuidv4 } from 'uuid'
import type { Opportunity } from '@/domain/entities/opportunity'
import { CUSTOMER_STATUS } from '@/domain/entities/customer'
import { OPPORTUNITY_STAGE } from '@/domain/enums/opportunity-stage'
import type { OpportunityStage } from '@/domain/enums/opportunity-stage'
import {
  canTransitionOpportunity,
  isValidProbability,
} from '@/domain/rules/opportunity.rules'
import { createMoney } from '@/domain/value-objects/money'
import { customerRepository } from '@/infrastructure/persistence/repositories/customer.repository'
import { opportunityRepository } from '@/infrastructure/persistence/repositories/opportunity.repository'
import { userRepository } from '@/infrastructure/persistence/repositories/user.repository'

export interface CreateOpportunityInput {
  title: string
  description?: string
  customerId: string
  assignedToId?: string
  estimatedValue: number
  probability: number
  expectedCloseDate: string
}

export type UpdateOpportunityInput = CreateOpportunityInput

function validateOpportunityInput(input: CreateOpportunityInput): void {
  if (!input.title.trim()) {
    throw new Error('El título de la oportunidad es obligatorio.')
  }

  if (!input.customerId.trim()) {
    throw new Error('Debes seleccionar un cliente.')
  }

  if (!Number.isFinite(input.probability) || !isValidProbability(input.probability)) {
    throw new Error('La probabilidad debe estar entre 0 y 100.')
  }

  if (!Number.isInteger(input.probability)) {
    throw new Error('La probabilidad debe ser un número entero.')
  }

  if (!input.expectedCloseDate || Number.isNaN(Date.parse(input.expectedCloseDate))) {
    throw new Error('Debes ingresar una fecha de cierre válida.')
  }

  createMoney(input.estimatedValue)
}

function getActiveCustomer(customerId: string) {
  const customer = customerRepository.getById(customerId)

  if (!customer || customer.status !== CUSTOMER_STATUS.ACTIVE) {
    throw new Error('El cliente seleccionado no existe o está inactivo.')
  }

  return customer
}

function getAssignedUserId(requestedUserId?: string): string {
  const activeUsers = userRepository.findActiveUsers()

  if (requestedUserId) {
    const requestedUser = activeUsers.find(
      (user) => user.id === requestedUserId,
    )

    if (!requestedUser) {
      throw new Error('El responsable seleccionado no existe o está inactivo.')
    }

    return requestedUser.id
  }

  const assignedUser = activeUsers[0]

  if (!assignedUser) {
    throw new Error(
      'No existe un usuario activo para asignar la oportunidad.',
    )
  }

  return assignedUser.id
}

function validateOpportunityStage(stage: OpportunityStage): void {
  const validStages = Object.values(OPPORTUNITY_STAGE) as OpportunityStage[]

  if (!validStages.includes(stage)) {
    throw new Error('La etapa de la oportunidad no es válida.')
  }
}

export function getOpportunities(search = ''): Opportunity[] {
  const normalizedSearch = search.trim().toLowerCase()
  const opportunities = opportunityRepository.getAll()

  if (!normalizedSearch) {
    return opportunities
  }

  return opportunities.filter((opportunity) => {
    const customer = customerRepository.getById(opportunity.customerId)
    const assignedUser = userRepository.getById(opportunity.assignedToId)
    const customerName = customer
      ? `${customer.firstName} ${customer.lastName} ${customer.companyName ?? ''}`
      : ''
    const assignedUserName = assignedUser
      ? `${assignedUser.firstName} ${assignedUser.lastName}`
      : ''

    return (
      opportunity.title.toLowerCase().includes(normalizedSearch) ||
      opportunity.description?.toLowerCase().includes(normalizedSearch) ||
      customerName.toLowerCase().includes(normalizedSearch) ||
      assignedUserName.toLowerCase().includes(normalizedSearch)
    )
  })
}

export function getOpportunityById(id: string): Opportunity | undefined {
  return opportunityRepository.getById(id)
}

export function getOpportunitiesByStage(
  stage: OpportunityStage,
): Opportunity[] {
  validateOpportunityStage(stage)
  return opportunityRepository.findByStage(stage)
}

export function getOpportunitiesByCustomer(
  customerId: string,
): Opportunity[] {
  return opportunityRepository.findByCustomer(customerId)
}

export function getOpportunitiesByAssignedUser(
  userId: string,
): Opportunity[] {
  return opportunityRepository.findByAssignedUser(userId)
}

export function getOpenOpportunities(): Opportunity[] {
  return opportunityRepository.findOpenOpportunities()
}

export function getPipelineValue(): number {
  return opportunityRepository.getPipelineValue()
}

export function createOpportunity(
  input: CreateOpportunityInput,
): Opportunity {
  validateOpportunityInput(input)
  getActiveCustomer(input.customerId)

  const now = new Date().toISOString()

  const opportunity: Opportunity = {
    id: uuidv4(),
    title: input.title.trim(),
    description: input.description?.trim() || undefined,
    customerId: input.customerId,
    assignedToId: getAssignedUserId(input.assignedToId),
    stage: OPPORTUNITY_STAGE.PROSPECTING,
    estimatedValue: createMoney(input.estimatedValue),
    probability: input.probability,
    expectedCloseDate: input.expectedCloseDate,
    createdAt: now,
    updatedAt: now,
  }

  return opportunityRepository.create(opportunity)
}

export function updateOpportunity(
  id: string,
  input: UpdateOpportunityInput,
): Opportunity {
  validateOpportunityInput(input)

  const existingOpportunity = opportunityRepository.getById(id)

  if (!existingOpportunity) {
    throw new Error('No se encontró la oportunidad que deseas actualizar.')
  }

  if (
    existingOpportunity.stage === OPPORTUNITY_STAGE.WON ||
    existingOpportunity.stage === OPPORTUNITY_STAGE.LOST
  ) {
    throw new Error('No puedes editar una oportunidad cerrada.')
  }

  getActiveCustomer(input.customerId)

  return opportunityRepository.update(id, {
    title: input.title.trim(),
    description: input.description?.trim() || undefined,
    customerId: input.customerId,
    assignedToId: getAssignedUserId(input.assignedToId),
    estimatedValue: createMoney(input.estimatedValue),
    probability: input.probability,
    expectedCloseDate: input.expectedCloseDate,
    updatedAt: new Date().toISOString(),
  })
}

export function updateOpportunityStage(
  id: string,
  nextStage: OpportunityStage,
  lostReason?: string,
): Opportunity {
  const existingOpportunity = opportunityRepository.getById(id)

  if (!existingOpportunity) {
    throw new Error('No se encontró la oportunidad que deseas actualizar.')
  }

  validateOpportunityStage(nextStage)

  if (!canTransitionOpportunity(existingOpportunity.stage, nextStage)) {
    throw new Error(
      'La transición solicitada no está permitida para esta oportunidad.',
    )
  }

  if (
    nextStage === OPPORTUNITY_STAGE.LOST &&
    !lostReason?.trim()
  ) {
    throw new Error('Debes indicar el motivo por el que se perdió la oportunidad.')
  }

  if (existingOpportunity.stage === nextStage) {
    return existingOpportunity
  }

  return opportunityRepository.update(id, {
    stage: nextStage,
    lostReason:
      nextStage === OPPORTUNITY_STAGE.LOST
        ? lostReason?.trim()
        : undefined,
    updatedAt: new Date().toISOString(),
  })
}

export function updateOpportunityProbability(
  id: string,
  probability: number,
): Opportunity {
  const existingOpportunity = opportunityRepository.getById(id)

  if (!existingOpportunity) {
    throw new Error('No se encontró la oportunidad que deseas actualizar.')
  }

  if (
    existingOpportunity.stage === OPPORTUNITY_STAGE.WON ||
    existingOpportunity.stage === OPPORTUNITY_STAGE.LOST
  ) {
    throw new Error('No puedes modificar una oportunidad cerrada.')
  }

  if (!isValidProbability(probability) || !Number.isInteger(probability)) {
    throw new Error('La probabilidad debe ser un número entero entre 0 y 100.')
  }

  return opportunityRepository.update(id, {
    probability,
    updatedAt: new Date().toISOString(),
  })
}
