import type { User } from '@/domain/entities/user'
import { BaseRepository } from './base.repository'

class UserRepository extends BaseRepository<User, 'users'> {
  constructor() {
    super('users')
  }

  findByEmail(email: string): User | undefined {
    return this.getAll().find(
      (user) => user.email.toLowerCase() === email.toLowerCase(),
    )
  }

  findActiveUsers(): User[] {
    return this.getAll().filter((user) => user.isActive)
  }

  findByRole(role: User['role']): User[] {
    return this.getAll().filter((user) => user.role === role)
  }
}

export const userRepository = new UserRepository()
