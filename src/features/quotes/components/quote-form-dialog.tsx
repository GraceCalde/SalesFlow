import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { Customer } from '@/domain/entities/customer'
import type { Product } from '@/domain/entities/product'
import type { Opportunity } from '@/domain/entities/opportunity'
import { BUSINESS_CONFIG } from '@/config/business'
import { calculateTax, formatMoney } from '@/domain/value-objects/money'
import {
  quoteSchema,
  type QuoteFormInput,
  type QuoteFormValues,
} from '@/features/quotes/schemas/quote.schema'
import { Plus, Trash2, FileText } from 'lucide-react'

interface QuoteFormDialogProps {
  customers: Customer[]
  products: Product[]
  opportunities: Opportunity[]
  onSubmit: (values: QuoteFormValues) => void | Promise<void>
  onCancel: () => void
  isSubmitting?: boolean
  initialValues?: QuoteFormInput
  title?: string
  submitLabel?: string
}

const inputClassName =
  'mt-1.5 w-full rounded-lg border border-[#D9DEDF] bg-white px-3.5 py-2.5 text-sm text-[#263331] outline-none transition placeholder:text-[#929DA5] focus:border-[#3B5A70] focus:ring-2 focus:ring-[#3B5A70]/10 disabled:cursor-not-allowed disabled:bg-[#F1F2F1]'

const labelClassName = 'text-sm font-medium text-[#354441]'

function QuoteFormDialog({
  customers,
  products,
  opportunities,
  onSubmit,
  onCancel,
  isSubmitting = false,
  initialValues,
  title = 'Crear cotización',
  submitLabel = 'Crear cotización',
}: QuoteFormDialogProps) {
  const form = useForm<QuoteFormInput, unknown, QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      customerId: initialValues?.customerId ?? '',
      opportunityId: initialValues?.opportunityId ?? '',
      validUntil: initialValues?.validUntil?.slice(0, 10) ?? '',
      notes: initialValues?.notes ?? '',
      items: initialValues?.items?.length
        ? initialValues.items
        : [{ productId: '', quantity: 1, description: '' }],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  })

  const customerId = useWatch({
    control: form.control,
    name: 'customerId',
  })

  const watchedItems = useWatch({
    control: form.control,
    name: 'items',
  })

  const selectedProductIds = new Set(
    (watchedItems ?? [])
      .map((item) => item.productId)
      .filter(Boolean),
  )

  const availableOpportunities = opportunities.filter(
    (opportunity) => opportunity.customerId === customerId,
  )

  const subtotal = (watchedItems ?? []).reduce((total, item) => {
    const product = products.find(
      (availableProduct) => availableProduct.id === item.productId,
    )

    const quantity = Number(item.quantity)

    if (!product || !Number.isSafeInteger(quantity) || quantity <= 0) {
      return total
    }

    return total + product.price * quantity
  }, 0)

  const taxAmount = calculateTax(subtotal)
  const total = subtotal + taxAmount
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
        aria-labelledby="quote-form-title"
        className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#E4E8EA] bg-[#F7F5EF] shadow-2xl"
      >
        <div className="border-b border-[#E1E5E5] px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#929DA5]">
            Gestión comercial
          </p>

          <h2
            id="quote-form-title"
            className="mt-1 text-xl font-semibold text-[#29465B]"
          >
            {title}
          </h2>

          <p className="mt-1 text-sm text-[#68747A]">
            Selecciona el cliente, define la vigencia y agrega los productos o
            servicios que incluirá la cotización.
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
              <div>
                <label htmlFor="quote-customer" className={labelClassName}>
                  Cliente *
                </label>

                <select
                  id="quote-customer"
                  {...form.register('customerId', {
                    onChange: () => {
                      form.setValue('opportunityId', '')
                    },
                  })}
                  className={inputClassName}
                  disabled={isSubmitting}
                >
                  <option value="">Selecciona un cliente</option>

                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.companyName ||
                        `${customer.firstName} ${customer.lastName}`}
                    </option>
                  ))}
                </select>

                {errors.customerId && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.customerId.message}
                  </p>
                )}

                {customers.length === 0 && (
                  <p className="mt-1 text-xs text-amber-700">
                    No hay clientes activos disponibles.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="quote-opportunity" className={labelClassName}>
                  Oportunidad relacionada
                </label>

                <select
                  id="quote-opportunity"
                  {...form.register('opportunityId')}
                  className={inputClassName}
                  disabled={isSubmitting || !customerId}
                >
                  <option value="">Sin oportunidad relacionada</option>

                  {availableOpportunities.map((opportunity) => (
                    <option key={opportunity.id} value={opportunity.id}>
                      {opportunity.title}
                    </option>
                  ))}
                </select>

                <p className="mt-1 text-xs text-[#929DA5]">
                  Solo se muestran oportunidades del cliente seleccionado.
                </p>
              </div>

              <div>
                <label htmlFor="quote-valid-until" className={labelClassName}>
                  Fecha de vencimiento *
                </label>

                <input
                  id="quote-valid-until"
                  type="date"
                  min={new Date().toLocaleDateString('en-CA', {
                    timeZone: BUSINESS_CONFIG.DEFAULT_TIMEZONE,
                  })}
                  {...form.register('validUntil')}
                  className={inputClassName}
                  disabled={isSubmitting}
                />

                {errors.validUntil && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.validUntil.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[#29465B]">
                  Productos y servicios
                </h3>
                <p className="mt-1 text-xs text-[#929DA5]">
                  Agrega los artículos y especifica las cantidades.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  append({
                    productId: '',
                    quantity: 1,
                    description: '',
                  })
                }
                disabled={isSubmitting || fields.length >= 50}
                className="inline-flex items-center gap-2 rounded-lg border border-[#C5C9CC] bg-white px-3.5 py-2 text-sm font-medium text-[#29465B] transition hover:bg-[#EAEEF0] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={16} />
                Agregar artículo
              </button>
            </div>

            {errors.items?.root && (
              <p className="mt-2 text-xs text-red-600">
                {errors.items.root.message}
              </p>
            )}

            {errors.items?.message && (
              <p className="mt-2 text-xs text-red-600">
                {errors.items.message}
              </p>
            )}

            <div className="mt-4 space-y-3">
              {fields.map((field, index) => {
                const selectedProduct = products.find(
                  (product) =>
                    product.id === watchedItems?.[index]?.productId,
                )

                return (
                  <div
                    key={field.id}
                    className="rounded-xl border border-[#E1E5E5] bg-white p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#929DA5]">
                        Artículo {index + 1}
                      </p>

                      <button
                        type="button"
                        onClick={() => remove(index)}
                        disabled={isSubmitting || fields.length === 1}
                        title="Eliminar artículo"
                        className="rounded-lg p-2 text-[#929DA5] transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(110px,0.7fr)]">
                      <div>
                        <label
                          htmlFor={`quote-product-${index}`}
                          className={labelClassName}
                        >
                          Producto o servicio *
                        </label>

                        <select
                          id={`quote-product-${index}`}
                          {...form.register(`items.${index}.productId`)}
                          className={inputClassName}
                          disabled={isSubmitting}
                        >
                          <option value="">Selecciona un producto</option>

                          {products.map((product) => (
                            <option
                              key={product.id}
                              value={product.id}
                              disabled={
                                selectedProductIds.has(product.id) &&
                                watchedItems?.[index]?.productId !== product.id
                              }
                            >
                              {product.name} · {formatMoney(product.price)}
                            </option>
                          ))}
                        </select>

                        {errors.items?.[index]?.productId && (
                          <p className="mt-1 text-xs text-red-600">
                            {errors.items[index].productId.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`quote-quantity-${index}`}
                          className={labelClassName}
                        >
                          Cantidad *
                        </label>

                        <input
                          id={`quote-quantity-${index}`}
                          type="number"
                          min="1"
                          max="100000"
                          step="1"
                          {...form.register(`items.${index}.quantity`, {
                            valueAsNumber: true,
                          })}
                          className={inputClassName}
                          disabled={isSubmitting}
                        />

                        {errors.items?.[index]?.quantity && (
                          <p className="mt-1 text-xs text-red-600">
                            {errors.items[index].quantity.message}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor={`quote-description-${index}`}
                          className={labelClassName}
                        >
                          Descripción adicional
                        </label>

                        <input
                          id={`quote-description-${index}`}
                          {...form.register(`items.${index}.description`)}
                          placeholder="Detalle opcional del artículo..."
                          className={inputClassName}
                          disabled={isSubmitting}
                        />

                        {errors.items?.[index]?.description && (
                          <p className="mt-1 text-xs text-red-600">
                            {errors.items[index].description.message}
                          </p>
                        )}
                      </div>
                    </div>

                    {selectedProduct && (
                      <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-[#E9ECEC] pt-3 text-sm">
                        <span className="text-[#68747A]">
                          Precio unitario:{' '}
                          <strong className="font-medium text-[#354441]">
                            {formatMoney(selectedProduct.price)}
                          </strong>
                        </span>

                        <span className="font-semibold text-[#29465B]">
                          Subtotal:{' '}
                          {formatMoney(
                            selectedProduct.price *
                              (Number(watchedItems?.[index]?.quantity) || 0),
                          )}
                        </span>
                      </div>
                    )}

                    {products.length === 0 && (
                      <p className="mt-2 text-xs text-amber-700">
                        No hay productos activos disponibles. Registra o
                        activa un producto antes de continuar.
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div>
            <label htmlFor="quote-notes" className={labelClassName}>
              Notas adicionales
            </label>

            <textarea
              id="quote-notes"
              {...form.register('notes')}
              rows={3}
              placeholder="Condiciones, observaciones o información adicional..."
              className={`${inputClassName} resize-y`}
              disabled={isSubmitting}
            />

            {errors.notes && (
              <p className="mt-1 text-xs text-red-600">
                {errors.notes.message}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-[#DCE2E4] bg-[#EEF1F1] p-5">
            <div className="flex items-center gap-2">
              <FileText size={18} className="text-[#3B5A70]" />
              <h3 className="text-sm font-semibold text-[#29465B]">
                Resumen de cotización
              </h3>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4 text-[#59636A]">
                <span>Subtotal</span>
                <span className="font-medium text-[#354441]">
                  {formatMoney(subtotal)}
                </span>
              </div>

              <div className="flex justify-between gap-4 text-[#59636A]">
                <span>IVA ({BUSINESS_CONFIG.TAX_PERCENTAGE}%)</span>
                <span className="font-medium text-[#354441]">
                  {formatMoney(taxAmount)}
                </span>
              </div>

              <div className="flex justify-between gap-4 border-t border-[#D3DADB] pt-3 text-base">
                <span className="font-semibold text-[#29465B]">Total</span>
                <span className="font-bold text-[#29465B]">
                  {formatMoney(total)}
                </span>
              </div>
            </div>

            <p className="mt-3 text-xs text-[#929DA5]">
              Importes expresados en quetzales (GTQ). Los cálculos definitivos
              se realizan en el servicio de cotizaciones.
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
              disabled={
                isSubmitting ||
                customers.length === 0 ||
                products.length === 0
              }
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

export { QuoteFormDialog }
