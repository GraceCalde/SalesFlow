import { z } from 'zod'

export const opportunitySchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'El título debe tener al menos 3 caracteres.')
    .max(120, 'El título no puede superar los 120 caracteres.'),

  description: z
    .string()
    .trim()
    .max(500, 'La descripción no puede superar los 500 caracteres.')
    .optional(),

  customerId: z
    .string()
    .min(1, 'Debes seleccionar un cliente.'),

  assignedToId: z
    .string()
    .optional(),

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

  probability: z
    .number()
    .finite('Ingresa una probabilidad válida.')
    .int('La probabilidad debe ser un número entero.')
    .min(0, 'La probabilidad mínima es 0%.')
    .max(100, 'La probabilidad máxima es 100%.'),

  expectedCloseDate: z
    .string()
    .min(1, 'Debes seleccionar una fecha de cierre.')
    .refine(
      (value) => !Number.isNaN(Date.parse(value)),
      'Ingresa una fecha de cierre válida.',
    ),
})

export type OpportunityFormInput = z.input<typeof opportunitySchema>
export type OpportunityFormValues = z.output<typeof opportunitySchema>
