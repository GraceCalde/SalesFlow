import { z } from 'zod'
import { CUSTOMER_TYPE } from '@/domain/entities/customer'

export const customerSchema = z
  .object({
    type: z.enum([
      CUSTOMER_TYPE.INDIVIDUAL,
      CUSTOMER_TYPE.COMPANY,
    ]),
    firstName: z
      .string()
      .trim()
      .min(2, 'El nombre debe tener al menos 2 caracteres.')
      .max(80, 'El nombre no puede superar los 80 caracteres.'),

    lastName: z
      .string()
      .trim()
      .min(2, 'El apellido debe tener al menos 2 caracteres.')
      .max(80, 'El apellido no puede superar los 80 caracteres.'),

    companyName: z
      .string()
      .trim()
      .max(150, 'La razón social no puede superar los 150 caracteres.')
      .optional(),

    email: z
      .string()
      .trim()
      .email('Ingresa un correo electrónico válido.')
      .max(150, 'El correo no puede superar los 150 caracteres.'),

    phone: z
      .string()
      .trim()
      .min(8, 'El teléfono debe tener al menos 8 caracteres.')
      .max(20, 'El teléfono no puede superar los 20 caracteres.'),

    taxId: z
      .string()
      .trim()
      .max(30, 'El NIT no puede superar los 30 caracteres.')
      .optional(),

    address: z
      .string()
      .trim()
      .max(200, 'La dirección no puede superar los 200 caracteres.')
      .optional(),

    city: z
      .string()
      .trim()
      .max(80, 'La ciudad no puede superar los 80 caracteres.')
      .optional(),

    notes: z
      .string()
      .trim()
      .max(500, 'Las notas no pueden superar los 500 caracteres.')
      .optional(),
  })
  .superRefine((data, context) => {
    if (
      data.type === CUSTOMER_TYPE.COMPANY &&
      !data.companyName
    ) {
      context.addIssue({
        code: 'custom',
        message: 'La razón social es obligatoria para empresas.',
        path: ['companyName'],
      })
    }
  })

export type CustomerFormValues = z.infer<typeof customerSchema>
