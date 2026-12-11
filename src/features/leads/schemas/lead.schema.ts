import { z } from 'zod'

export const leadSchema = z.object({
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
    .max(150, 'La empresa no puede superar los 150 caracteres.')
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

  source: z
    .string()
    .trim()
    .min(2, 'La fuente debe tener al menos 2 caracteres.')
    .max(80, 'La fuente no puede superar los 80 caracteres.'),

  estimatedValue: z
    .number()
    .finite('Ingresa un valor estimado válido.')
    .min(0, 'El valor estimado no puede ser negativo.')
    .max(
      Number.MAX_SAFE_INTEGER / 100,
      'El valor estimado supera el límite permitido.',
    )
    .refine(
      (value) => Number.isInteger(value * 100),
      'El valor estimado admite como máximo dos decimales.',
    )
    .transform((value) => Math.round(value * 100)),

  assignedToId: z.string().optional(),

  notes: z
    .string()
    .trim()
    .max(500, 'Las notas no pueden superar los 500 caracteres.')
    .optional(),
})

export type LeadFormInput = z.input<typeof leadSchema>
export type LeadFormValues = z.output<typeof leadSchema>
