import { z } from 'zod'

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre del producto es obligatorio.')
    .max(120, 'El nombre no puede superar los 120 caracteres.'),

  description: z
    .string()
    .max(500, 'La descripción no puede superar los 500 caracteres.')
    .optional(),

  sku: z
    .string()
    .trim()
    .min(1, 'El código SKU es obligatorio.')
    .max(40, 'El código SKU no puede superar los 40 caracteres.'),

  category: z
    .string()
    .trim()
    .min(1, 'La categoría es obligatoria.')
    .max(60, 'La categoría no puede superar los 60 caracteres.'),

  price: z
    .string()
    .min(1, 'El precio es obligatorio.')
    .refine(
      (value) => Number.isFinite(Number(value)),
      'Ingresa un precio válido.',
    )
    .refine(
      (value) => Number(value) >= 0,
      'El precio no puede ser negativo.',
    )
    .transform((value) => Math.round(Number(value) * 100)),

  cost: z
    .string()
    .optional()
    .transform((value) => {
      if (!value?.trim()) return undefined
      return Math.round(Number(value) * 100)
    }),
})

export type ProductFormInput = z.input<typeof productSchema>
export type ProductFormValues = z.output<typeof productSchema>
