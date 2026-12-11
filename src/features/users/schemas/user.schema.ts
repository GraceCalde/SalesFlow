import { z } from 'zod'
import { USER_ROLE } from '@/domain/enums/user-role'

export const userSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres.')
    .max(80, 'El nombre no puede superar 80 caracteres.'),
  lastName: z
    .string()
    .trim()
    .min(2, 'El apellido debe tener al menos 2 caracteres.')
    .max(80, 'El apellido no puede superar 80 caracteres.'),
  email: z
    .string()
    .trim()
    .email('Ingresa un correo electrónico válido.')
    .max(150, 'El correo no puede superar 150 caracteres.'),
  role: z.enum([
    USER_ROLE.ADMIN,
    USER_ROLE.MANAGER,
    USER_ROLE.SALES,
  ]),
})

export type UserFormValues = z.infer<typeof userSchema>
