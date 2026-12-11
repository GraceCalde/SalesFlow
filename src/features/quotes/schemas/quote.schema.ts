import { z } from 'zod'

export const quoteItemSchema = z.object({
  productId: z
    .string()
    .min(1, 'Debes seleccionar un producto.'),

  quantity: z
    .number()
    .finite('Ingresa una cantidad válida.')
    .int('La cantidad debe ser un número entero.')
    .min(1, 'La cantidad mínima es 1.')
    .max(100000, 'La cantidad supera el límite permitido.'),

  description: z
    .string()
    .trim()
    .max(500, 'La descripción no puede superar los 500 caracteres.')
    .optional(),
})

export const quoteSchema = z.object({
  customerId: z
    .string()
    .min(1, 'Debes seleccionar un cliente.'),

  opportunityId: z
    .string()
    .optional(),

  validUntil: z
    .string()
    .min(1, 'Debes seleccionar una fecha de vencimiento.')
    .refine(
      (value) => !Number.isNaN(Date.parse(value)),
      'Ingresa una fecha de vencimiento válida.',
    ),

  notes: z
    .string()
    .trim()
    .max(1000, 'Las notas no pueden superar los 1000 caracteres.')
    .optional(),

  items: z
    .array(quoteItemSchema)
    .min(1, 'Agrega al menos un producto a la cotización.')
    .max(50, 'Una cotización no puede superar los 50 artículos.'),
})

export type QuoteFormInput = z.input<typeof quoteSchema>
export type QuoteFormValues = z.output<typeof quoteSchema>
