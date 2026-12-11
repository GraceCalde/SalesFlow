import type { UserRole } from '@/domain/enums/user-role'

export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  role: UserRole
  avatar?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}
