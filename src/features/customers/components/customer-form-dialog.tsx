import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CUSTOMER_TYPE } from '@/domain/entities/customer'
import {
  customerSchema,
  type CustomerFormValues,
} from '@/features/customers/schemas/customer.schema'

interface CustomerFormDialogProps {
  onSubmit: (values: CustomerFormValues) => void | Promise<void>
  onCancel: () => void
  isSubmitting?: boolean
  initialValues?: CustomerFormValues
  title?: string
  submitLabel?: string
}

const inputClassName =
  'mt-1.5 w-full rounded-lg border border-[#D9DEDF] bg-white px-3.5 py-2.5 text-sm text-[#263331] outline-none transition placeholder:text-[#929DA5] focus:border-[#3B5A70] focus:ring-2 focus:ring-[#3B5A70]/10 disabled:cursor-not-allowed disabled:bg-[#F1F2F1]'

const labelClassName = 'text-sm font-medium text-[#354441]'

function CustomerFormDialog({
  onSubmit,
  onCancel,
  isSubmitting = false,
  initialValues,
  title = 'Registrar nuevo cliente',
  submitLabel = 'Registrar cliente',
}: CustomerFormDialogProps) {
  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: initialValues ?? {
      type: CUSTOMER_TYPE.INDIVIDUAL,
      firstName: '',
      lastName: '',
      companyName: '',
      email: '',
      phone: '',
      taxId: '',
      address: '',
      city: '',
      notes: '',
    },
  })

  const customerType = useWatch({
    control: form.control,
    name: 'type',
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
        aria-labelledby="customer-form-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E4E8EA] bg-[#F7F5EF] shadow-2xl"
      >
        <div className="border-b border-[#E1E5E5] px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#929DA5]">
            Gestión comercial
          </p>
          <h2
            id="customer-form-title"
            className="mt-1 text-xl font-semibold text-[#29465B]"
          >
            {title}
          </h2>
          <p className="mt-1 text-sm text-[#68747A]">
            Completa la información del cliente y guarda los cambios.
          </p>
        </div>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-6 px-6 py-5"
        >
          <div>
            <h3 className="text-sm font-semibold text-[#29465B]">
              Tipo de cliente
            </h3>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <label
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                  customerType === CUSTOMER_TYPE.INDIVIDUAL
                    ? 'border-[#3B5A70] bg-[#E9EEF0]'
                    : 'border-[#D9DEDF] bg-white hover:border-[#929DA5]'
                }`}
              >
                <input
                  type="radio"
                  value={CUSTOMER_TYPE.INDIVIDUAL}
                  {...form.register('type')}
                  disabled={isSubmitting}
                  className="accent-[#29465B]"
                />
                <span>
                  <span className="block text-sm font-semibold text-[#29465B]">
                    Persona individual
                  </span>
                  <span className="mt-0.5 block text-xs text-[#68747A]">
                    Cliente particular
                  </span>
                </span>
              </label>

              <label
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                  customerType === CUSTOMER_TYPE.COMPANY
                    ? 'border-[#3B5A70] bg-[#E9EEF0]'
                    : 'border-[#D9DEDF] bg-white hover:border-[#929DA5]'
                }`}
              >
                <input
                  type="radio"
                  value={CUSTOMER_TYPE.COMPANY}
                  {...form.register('type')}
                  disabled={isSubmitting}
                  className="accent-[#29465B]"
                />
                <span>
                  <span className="block text-sm font-semibold text-[#29465B]">
                    Empresa
                  </span>
                  <span className="mt-0.5 block text-xs text-[#68747A]">
                    Organización o negocio
                  </span>
                </span>
              </label>
            </div>
          </div>

          {customerType === CUSTOMER_TYPE.COMPANY && (
            <div>
              <label htmlFor="companyName" className={labelClassName}>
                Razón social *
              </label>
              <input
                id="companyName"
                {...form.register('companyName')}
                placeholder="Ej. Comercializadora del Norte, S.A."
                className={inputClassName}
                disabled={isSubmitting}
              />
              {errors.companyName && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.companyName.message}
                </p>
              )}
            </div>
          )}

          <div>
            <h3 className="text-sm font-semibold text-[#29465B]">
              Información de contacto
            </h3>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className={labelClassName}>
                  Nombre *
                </label>
                <input
                  id="firstName"
                  {...form.register('firstName')}
                  placeholder="Nombre"
                  className={inputClassName}
                  disabled={isSubmitting}
                />
                {errors.firstName && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="lastName" className={labelClassName}>
                  Apellido *
                </label>
                <input
                  id="lastName"
                  {...form.register('lastName')}
                  placeholder="Apellido"
                  className={inputClassName}
                  disabled={isSubmitting}
                />
                {errors.lastName && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.lastName.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="email" className={labelClassName}>
                  Correo electrónico *
                </label>
                <input
                  id="email"
                  type="email"
                  {...form.register('email')}
                  placeholder="correo@empresa.com"
                  className={inputClassName}
                  disabled={isSubmitting}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className={labelClassName}>
                  Teléfono *
                </label>
                <input
                  id="phone"
                  type="tel"
                  {...form.register('phone')}
                  placeholder="Ej. 5555-1234"
                  className={inputClassName}
                  disabled={isSubmitting}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.phone.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#29465B]">
              Información adicional
            </h3>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="taxId" className={labelClassName}>
                  NIT
                </label>
                <input
                  id="taxId"
                  {...form.register('taxId')}
                  placeholder="Ej. 1234567-8"
                  className={inputClassName}
                  disabled={isSubmitting}
                />
                {errors.taxId && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.taxId.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="city" className={labelClassName}>
                  Ciudad
                </label>
                <input
                  id="city"
                  {...form.register('city')}
                  placeholder="Ej. Ciudad de Guatemala"
                  className={inputClassName}
                  disabled={isSubmitting}
                />
                {errors.city && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.city.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="address" className={labelClassName}>
                  Dirección
                </label>
                <input
                  id="address"
                  {...form.register('address')}
                  placeholder="Dirección del cliente"
                  className={inputClassName}
                  disabled={isSubmitting}
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.address.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="notes" className={labelClassName}>
                  Notas
                </label>
                <textarea
                  id="notes"
                  {...form.register('notes')}
                  rows={3}
                  placeholder="Información adicional sobre el cliente..."
                  className={`${inputClassName} resize-y`}
                  disabled={isSubmitting}
                />
                {errors.notes && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.notes.message}
                  </p>
                )}
              </div>
            </div>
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

export { CustomerFormDialog }
