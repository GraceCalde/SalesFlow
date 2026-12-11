import { v4 as uuidv4 } from 'uuid'
import type { User } from '@/domain/entities/user'
import { USER_ROLE } from '@/domain/enums/user-role'
import { userRepository } from '@/infrastructure/persistence/repositories/user.repository'
import type { UserFormValues } from '@/features/users/schemas/user.schema'

export function getUsers(search = ''): User[] {
  const normalizedSearch = search.trim().toLowerCase()

  return userRepository
    .getAll()
    .filter((user) => {
      if (!normalizedSearch) return true

      const fullName = `${user.firstName} ${user.lastName}`.toLowerCase()

      return (
        fullName.includes(normalizedSearch) ||
        user.email.toLowerCase().includes(normalizedSearch) ||
        user.role.toLowerCase().includes(normalizedSearch)
      )
    })
    .sort((a, b) => a.firstName.localeCompare(b.firstName))
}

export function getUserById(id: string): User | undefined {
  return userRepository.getById(id)
}

function validateUserInput(input: UserFormValues): void {
  if (
    !Object.values(USER_ROLE).includes(input.role)
  ) {
    throw new Error('El rol seleccionado no es válido.')
  }
}

function ensureUniqueEmail(email: string, excludedId?: string): void {
  const existingUser = userRepository.findByEmail(email)

  if (existingUser && existingUser.id !== excludedId) {
    throw new Error(
      'Ya existe un usuario registrado con ese correo electrónico.',
    )
  }
}

function ensureActiveAdministratorRemains(
  user: User,
  nextRole: User['role'],
  nextStatus: boolean,
): void {
  const isRemovingActiveAdministrator =
    user.role === USER_ROLE.ADMIN &&
    user.isActive &&
    (nextRole !== USER_ROLE.ADMIN || !nextStatus)

  if (!isRemovingActiveAdministrator) return

  const otherActiveAdministrators = userRepository
    .findActiveUsers()
    .filter(
      (candidate) =>
        candidate.id !== user.id &&
        candidate.role === USER_ROLE.ADMIN,
    )

  if (otherActiveAdministrators.length === 0) {
    throw new Error(
      'No puedes retirar al último administrador activo del sistema.',
    )
  }
}

export function createUser(input: UserFormValues): User {
  validateUserInput(input)

  const email = input.email.trim().toLowerCase()
  ensureUniqueEmail(email)

  const now = new Date().toISOString()

  const user: User = {
    id: uuidv4(),
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email,
    role: input.role,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  }

  return userRepository.create(user)
}

export function updateUser(
  id: string,
  input: UserFormValues,
): User {
  validateUserInput(input)

  const existingUser = userRepository.getById(id)

  if (!existingUser) {
    throw new Error('No se encontró el usuario que deseas actualizar.')
  }

  const email = input.email.trim().toLowerCase()
  ensureUniqueEmail(email, id)

  ensureActiveAdministratorRemains(
    existingUser,
    input.role,
    existingUser.isActive,
  )

  return userRepository.update(id, {
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email,
    role: input.role,
    updatedAt: new Date().toISOString(),
  })
}

export function updateUserStatus(
  id: string,
  isActive: boolean,
): User {
  const existingUser = userRepository.getById(id)

  if (!existingUser) {
    throw new Error('No se encontró el usuario que deseas actualizar.')
  }

  if (existingUser.isActive === isActive) {
    return existingUser
  }

  ensureActiveAdministratorRemains(
    existingUser,
    existingUser.role,
    isActive,
  )

  return userRepository.update(id, {
    isActive,
    updatedAt: new Date().toISOString(),
  })
}
