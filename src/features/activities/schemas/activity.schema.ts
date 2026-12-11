import { z } from 'zod'
import { ACTIVITY_TYPE } from '@/domain/enums/activity-type'

const activityTypes = Object.values(ACTIVITY_TYPE) as [
  string,
  ...string[],
]

export const activitySchema = z.object({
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

  type: z.enum(activityTypes, {
    error: 'Debes seleccionar un tipo de actividad.',
  }),

  assignedToId: z.string().optional(),

  customerId: z.string().optional(),
  leadId: z.string().optional(),
  opportunityId: z.string().optional(),

  dueDate: z
    .string()
    .min(1, 'Debes seleccionar una fecha límite.')
    .refine(
      (value) => !Number.isNaN(Date.parse(value)),
      'Ingresa una fecha límite válida.',
    ),
}).refine(
  (values) => {
    const selectedEntities = [
      values.customerId,
      values.leadId,
      values.opportunityId,
    ].filter(Boolean)

    return selectedEntities.length === 1
  },
  {
    message: 'Selecciona exactamente un cliente, lead u oportunidad.',
    path: ['customerId'],
  },
)

export type ActivityFormInput = z.input<typeof activitySchema>
export type ActivityFormValues = z.output<typeof activitySchema>
