import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  productSchema,
  type ProductFormInput,
  type ProductFormValues,
} from '@/features/products/schemas/product.schema'

interface ProductFormDialogProps {
  onSubmit: (values: ProductFormValues) => void | Promise<void>
  onCancel: () => void
  isSubmitting?: boolean
  initialValues?: ProductFormInput
  title?: string
  submitLabel?: string
}

const inputClassName =
  'mt-1.5 w-full rounded-lg border border-[#D9DEDF] bg-white px-3.5 py-2.5 text-sm text-[#263331] outline-none transition placeholder:text-[#929DA5] focus:border-[#3B5A70] focus:ring-2 focus:ring-[#3B5A70]/10 disabled:cursor-not-allowed disabled:bg-[#F1F2F1]'

const labelClassName = 'text-sm font-medium text-[#354441]'

function ProductFormDialog({
  onSubmit,
  onCancel,
  isSubmitting = false,
  initialValues,
  title = 'Registrar nuevo producto',
  submitLabel = 'Registrar producto',
}: ProductFormDialogProps) {
  const form = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: initialValues?.name ?? '',
      description: initialValues?.description ?? '',
      sku: initialValues?.sku ?? '',
      category: initialValues?.category ?? '',
      price: initialValues?.price ?? '',
      cost: initialValues?.cost ?? '',
    },
  })

  const errors = form.formState.errors

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#192D35]/45 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onCancel()
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E4E8EA] bg-[#F7F5EF] shadow-2xl"
      >
        <div className="border-b border-[#E1E5E5] px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#929DA5]">
            Gestión comercial
          </p>

          <h2
            id="product-form-title"
            className="mt-1 text-xl font-semibold text-[#29465B]"
          >
            {title}
          </h2>

          <p className="mt-1 text-sm text-[#68747A]">
            Completa la información del producto o servicio que deseas
            comercializar.
          </p>
        </div>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-6 px-6 py-5"
        >
          <div>
            <h3 className="text-sm font-semibold text-[#29465B]">
              Información general
            </h3>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="name" className={labelClassName}>
                  Nombre del producto o servicio *
                </label>
                <input
                  id="name"
                  {...form.register('name')}
                  placeholder="Ej. Licencia CRM Empresarial"
                  className={inputClassName}
                  disabled={isSubmitting}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="sku" className={labelClassName}>
                  Código SKU *
                </label>
                <input
                  id="sku"
                  {...form.register('sku')}
                  placeholder="Ej. CRM-EMP-001"
                  className={inputClassName}
                  disabled={isSubmitting}
                />
                {errors.sku && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.sku.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="category" className={labelClassName}>
                  Categoría *
                </label>
                <input
                  id="category"
                  {...form.register('category')}
                  placeholder="Ej. Software"
                  className={inputClassName}
                  disabled={isSubmitting}
                />
                {errors.category && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.category.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="description" className={labelClassName}>
                  Descripción
                </label>
                <textarea
                  id="description"
                  {...form.register('description')}
                  rows={3}
                  placeholder="Describe las características del producto o servicio..."
                  className={`${inputClassName} resize-y`}
                  disabled={isSubmitting}
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.description.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#29465B]">
              Información financiera
            </h3>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="price" className={labelClassName}>
                  Precio de venta (Q) *
                </label>
                <input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  {...form.register('price')}
                  placeholder="0.00"
                  className={inputClassName}
                  disabled={isSubmitting}
                />
                {errors.price && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.price.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="cost" className={labelClassName}>
                  Costo (Q)
                </label>
                <input
                  id="cost"
                  type="number"
                  min="0"
                  step="0.01"
                  {...form.register('cost')}
                  placeholder="0.00"
                  className={inputClassName}
                  disabled={isSubmitting}
                />
                {errors.cost && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.cost.message}
                  </p>
                )}
              </div>
            </div>

            <p className="mt-3 text-xs text-[#929DA5]">
              Ingresa los importes en quetzales. El sistema los almacena
              internamente en centavos. El IVA se calculará al generar
              cotizaciones.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[#E1E5E5] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="rounded-lg border border-[#C5C9CC] bg-white px-5 py-2.5 text-sm font-medium text-[#46535D] transition hover:bg-[#EAEEF0] disabled:opacity-50"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-[#29465B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3B5A70] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Guardando...' : submitLabel}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export { ProductFormDialog }
