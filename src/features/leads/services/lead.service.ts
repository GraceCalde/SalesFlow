import { v4 as uuidv4 } from 'uuid'
import type { Customer } from '@/domain/entities/customer'
import {
  CUSTOMER_STATUS,
  CUSTOMER_TYPE,
} from '@/domain/entities/customer'
import type { Lead } from '@/domain/entities/lead'
import { LEAD_STATUS } from '@/domain/enums/lead-status'
import type { LeadStatus } from '@/domain/enums/lead-status'
import { createMoney } from '@/domain/value-objects/money'
import { customerRepository } from '@/infrastructure/persistence/repositories/customer.repository'
import { leadRepository } from '@/infrastructure/persistence/repositories/lead.repository'
import { userRepository } from '@/infrastructure/persistence/repositories/user.repository'

export interface CreateLeadInput {
  firstName: string
  lastName: string
  companyName?: string
  email: string
  phone: string
  source: string
  estimatedValue: number
  notes?: string
  assignedToId?: string
}

export type UpdateLeadInput = CreateLeadInput

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

function getAssignedUserId(requestedUserId?: string): string {
  const activeUsers = userRepository.findActiveUsers()

  if (requestedUserId) {
    const requestedUser = activeUsers.find(
      (user) => user.id === requestedUserId,
    )

    if (!requestedUser) {
      throw new Error(
        'El usuario seleccionado no existe o está inactivo.',
      )
    }

    return requestedUser.id
  }

  const assignedUser = activeUsers[0]

  if (!assignedUser) {
    throw new Error(
      'No existe un usuario activo para asignar el nuevo lead.',
    )
  }

  return assignedUser.id
}

function validateLeadStatus(status: LeadStatus): void {
  const validStatuses = Object.values(LEAD_STATUS) as LeadStatus[]

  if (!validStatuses.includes(status)) {
    throw new Error('El estado del lead no es válido.')
  }
}

function validateLeadInput(input: CreateLeadInput): void {
  if (!input.firstName.trim() || !input.lastName.trim()) {
    throw new Error('El nombre y apellido son obligatorios.')
  }

  if (!input.email.trim()) {
    throw new Error('El correo electrónico es obligatorio.')
  }

  if (!input.phone.trim()) {
    throw new Error('El teléfono es obligatorio.')
  }

  if (!input.source.trim()) {
    throw new Error('La fuente del lead es obligatoria.')
  }

  createMoney(input.estimatedValue)
}

export function getLeads(search = ''): Lead[] {
  return leadRepository.search(search)
}

export function getLeadById(id: string): Lead | undefined {
  return leadRepository.getById(id)
}

export function getLeadsByStatus(status: LeadStatus): Lead[] {
  validateLeadStatus(status)
  return leadRepository.findByStatus(status)
}

export function getLeadsByAssignedUser(userId: string): Lead[] {
  return leadRepository.findByAssignedUser(userId)
}

export function getQualifiedLeads(): Lead[] {
  return leadRepository.findByStatus(LEAD_STATUS.QUALIFIED)
}

export function createLead(input: CreateLeadInput): Lead {
  validateLeadInput(input)

  const normalizedEmail = normalizeEmail(input.email)

  if (leadRepository.findByEmail(normalizedEmail)) {
    throw new Error(
      'Ya existe un lead registrado con ese correo electrónico.',
    )
  }

  if (customerRepository.findByEmail(normalizedEmail)) {
    throw new Error(
      'Este correo electrónico ya pertenece a un cliente registrado.',
    )
  }

  const now = new Date().toISOString()

  const lead: Lead = {
    id: uuidv4(),
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    companyName: input.companyName?.trim() || undefined,
    email: normalizedEmail,
    phone: input.phone.trim(),
    source: input.source.trim(),
    status: LEAD_STATUS.NEW,
    estimatedValue: createMoney(input.estimatedValue),
    assignedToId: getAssignedUserId(input.assignedToId),
    notes: input.notes?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  }

  return leadRepository.create(lead)
}

export function updateLead(
  id: string,
  input: UpdateLeadInput,
): Lead {
  validateLeadInput(input)

  const existingLead = leadRepository.getById(id)

  if (!existingLead) {
    throw new Error('No se encontró el lead que deseas actualizar.')
  }

  if (existingLead.status === LEAD_STATUS.CONVERTED) {
    throw new Error('No puedes modificar un lead que ya fue convertido.')
  }

  const normalizedEmail = normalizeEmail(input.email)
  const leadWithEmail = leadRepository.findByEmail(normalizedEmail)

  if (leadWithEmail && leadWithEmail.id !== id) {
    throw new Error(
      'Otro lead ya está registrado con ese correo electrónico.',
    )
  }

  const customerWithEmail = customerRepository.findByEmail(normalizedEmail)

  if (customerWithEmail) {
    throw new Error(
      'Este correo electrónico ya pertenece a un cliente registrado.',
    )
  }

  return leadRepository.update(id, {
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    companyName: input.companyName?.trim() || undefined,
    email: normalizedEmail,
    phone: input.phone.trim(),
    source: input.source.trim(),
    estimatedValue: createMoney(input.estimatedValue),
    assignedToId: getAssignedUserId(input.assignedToId),
    notes: input.notes?.trim() || undefined,
    updatedAt: new Date().toISOString(),
  })
}

export function updateLeadStatus(
  id: string,
  status: LeadStatus,
): Lead {
  const existingLead = leadRepository.getById(id)

  if (!existingLead) {
    throw new Error('No se encontró el lead que deseas actualizar.')
  }

  validateLeadStatus(status)

  if (existingLead.status === LEAD_STATUS.CONVERTED) {
    throw new Error('Un lead convertido no puede cambiar de estado.')
  }

  if (status === LEAD_STATUS.CONVERTED) {
    throw new Error(
      'Utiliza la función de conversión para convertir un lead en cliente.',
    )
  }

  if (existingLead.status === status) {
    return existingLead
  }

  return leadRepository.update(id, {
    status,
    updatedAt: new Date().toISOString(),
  })
}

export function convertLeadToCustomer(id: string): Customer {
  const existingLead = leadRepository.getById(id)

  if (!existingLead) {
    throw new Error('No se encontró el lead que deseas convertir.')
  }

  if (existingLead.status === LEAD_STATUS.CONVERTED) {
    throw new Error('Este lead ya fue convertido en cliente.')
  }

  if (existingLead.status !== LEAD_STATUS.QUALIFIED) {
    throw new Error(
      'Solo puedes convertir leads que hayan sido calificados.',
    )
  }

  const normalizedEmail = normalizeEmail(existingLead.email)

  if (customerRepository.findByEmail(normalizedEmail)) {
    throw new Error(
      'Ya existe un cliente registrado con el correo de este lead.',
    )
  }

  const activeUsers = userRepository.findActiveUsers()
  const originalAssignedUser = activeUsers.find(
    (user) => user.id === existingLead.assignedToId,
  )
  const assignedUser = originalAssignedUser ?? activeUsers[0]

  if (!assignedUser) {
    throw new Error(
      'No existe un usuario activo para asignar el nuevo cliente.',
    )
  }

  const now = new Date().toISOString()

  const customer: Customer = {
    id: uuidv4(),
    type: existingLead.companyName
      ? CUSTOMER_TYPE.COMPANY
      : CUSTOMER_TYPE.INDIVIDUAL,
    firstName: existingLead.firstName,
    lastName: existingLead.lastName,
    companyName: existingLead.companyName || undefined,
    email: normalizedEmail,
    phone: existingLead.phone,
    notes: existingLead.notes,
    assignedToId: assignedUser.id,
    status: CUSTOMER_STATUS.ACTIVE,
    createdAt: now,
    updatedAt: now,
  }

  const createdCustomer = customerRepository.create(customer)

  leadRepository.update(id, {
    status: LEAD_STATUS.CONVERTED,
    convertedCustomerId: createdCustomer.id,
    updatedAt: now,
  })

  return createdCustomer
}
