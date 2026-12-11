import { v4 as uuidv4 } from 'uuid'
import type { Customer, CustomerType } from '@/domain/entities/customer'
import {
  CUSTOMER_STATUS,
  CUSTOMER_TYPE,
} from '@/domain/entities/customer'
import { customerRepository } from '@/infrastructure/persistence/repositories/customer.repository'
import { userRepository } from '@/infrastructure/persistence/repositories/user.repository'

export interface CreateCustomerInput {
  type: CustomerType
  firstName: string
  lastName: string
  companyName?: string
  email: string
  phone: string
  taxId?: string
  address?: string
  city?: string
  notes?: string
}

export type UpdateCustomerInput = CreateCustomerInput

export function getCustomers(search = ''): Customer[] {
  return customerRepository.search(search)
}

export function getCustomerById(id: string): Customer | undefined {
  return customerRepository.getById(id)
}

export function getActiveCustomers(): Customer[] {
  return customerRepository.findActiveCustomers()
}

export function searchCustomers(query: string): Customer[] {
  return customerRepository.search(query)
}

export function createCustomer(input: CreateCustomerInput): Customer {
  const normalizedEmail = input.email.trim().toLowerCase()

  if (customerRepository.findByEmail(normalizedEmail)) {
    throw new Error(
      'Ya existe un cliente registrado con ese correo electrónico.',
    )
  }

  const activeUsers = userRepository.findActiveUsers()
  const assignedUser = activeUsers[0]

  if (!assignedUser) {
    throw new Error(
      'No existe un usuario activo para asignar el nuevo cliente.',
    )
  }

  const now = new Date().toISOString()
  const companyName = input.companyName?.trim()

  const customer: Customer = {
    id: uuidv4(),
    type: input.type,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    companyName:
      input.type === CUSTOMER_TYPE.COMPANY
        ? companyName || undefined
        : undefined,
    email: normalizedEmail,
    phone: input.phone.trim(),
    taxId: input.taxId?.trim() || undefined,
    address: input.address?.trim() || undefined,
    city: input.city?.trim() || undefined,
    notes: input.notes?.trim() || undefined,
    assignedToId: assignedUser.id,
    status: CUSTOMER_STATUS.ACTIVE,
    createdAt: now,
    updatedAt: now,
  }

  return customerRepository.create(customer)
}

export function updateCustomer(
  id: string,
  input: UpdateCustomerInput,
): Customer {
  const existingCustomer = customerRepository.getById(id)

  if (!existingCustomer) {
    throw new Error('No se encontró el cliente que deseas actualizar.')
  }

  const normalizedEmail = input.email.trim().toLowerCase()
  const customerWithEmail = customerRepository.findByEmail(normalizedEmail)

  if (customerWithEmail && customerWithEmail.id !== id) {
    throw new Error(
      'Otro cliente ya está registrado con ese correo electrónico.',
    )
  }

  const companyName = input.companyName?.trim()

  return customerRepository.update(id, {
    type: input.type,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    companyName:
      input.type === CUSTOMER_TYPE.COMPANY
        ? companyName || undefined
        : undefined,
    email: normalizedEmail,
    phone: input.phone.trim(),
    taxId: input.taxId?.trim() || undefined,
    address: input.address?.trim() || undefined,
    city: input.city?.trim() || undefined,
    notes: input.notes?.trim() || undefined,
    updatedAt: new Date().toISOString(),
  })
}

export function updateCustomerStatus(
  id: string,
  status: Customer['status'],
): Customer {
  const existingCustomer = customerRepository.getById(id)

  if (!existingCustomer) {
    throw new Error('No se encontró el cliente que deseas actualizar.')
  }

  if (
    status !== CUSTOMER_STATUS.ACTIVE &&
    status !== CUSTOMER_STATUS.INACTIVE
  ) {
    throw new Error('El estado del cliente no es válido.')
  }

  if (existingCustomer.status === status) {
    return existingCustomer
  }

  return customerRepository.update(id, {
    status,
    updatedAt: new Date().toISOString(),
  })
}
