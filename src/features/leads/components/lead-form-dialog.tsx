import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  leadSchema,
  type LeadFormInput,
  type LeadFormValues,
} from '@/features/leads/schemas/lead.schema'

interface LeadFormDialogProps {
  onSubmit: (values: LeadFormValues) => void | Promise<void>
  onCancel: () => void
  isSubmitting?: boolean
  initialValues?: LeadFormValues
  title?: string
  submitLabel?: string
}

const inputClassName =
  'mt-1.5 w-full rounded-lg border border-[#D9DEDF] bg-white px-3.5 py-2.5 text-sm text-[#263331] outline-none transition placeholder:text-[#929DA5] focus:border-[#3B5A70] focus:ring-2 focus:ring-[#3B5A70]/10 disabled:cursor-not-allowed disabled:bg-[#F1F2F1]'

const labelClassName = 'text-sm font-medium text-[#354441]'

function LeadFormDialog({
  onSubmit,
  onCancel,
  isSubmitting = false,
  initialValues,
  title = 'Registrar nuevo lead',
  submitLabel = 'Registrar lead',
}: LeadFormDialogProps) {
  const form = useForm<LeadFormInput, unknown, LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      firstName: initialValues?.firstName ?? '',
      lastName: initialValues?.lastName ?? '',
      companyName: initialValues?.companyName ?? '',
      email: initialValues?.email ?? '',
      phone: initialValues?.phone ?? '',
      source: initialValues?.source ?? '',
      estimatedValue:
        initialValues?.estimatedValue !== undefined
          ? initialValues.estimatedValue / 100
          : 0,
      assignedToId: initialValues?.assignedToId ?? '',
      notes: initialValues?.notes ?? '',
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
        aria-labelledby="lead-form-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E4E8EA] bg-[#F7F5EF] shadow-2xl"
      >
        <div className="border-b border-[#E1E5E5] px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#929DA5]">
            Gestión comercial
          </p>

          <h2
            id="lead-form-title"
            className="mt-1 text-xl font-semibold text-[#29465B]"
          >
            {title}
          </h2>

          <p className="mt-1 text-sm text-[#68747A]">
            Registra la información del prospecto y su oportunidad comercial.
          </p>
        </div>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-6 px-6 py-5"
        >
          <div>
            <h3 className="text-sm font-semibold text-[#29465B]">
              Información del prospecto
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

              <div className="sm:col-span-2">
                <label htmlFor="companyName" className={labelClassName}>
                  Empresa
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
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#29465B]">
              Información de contacto
            </h3>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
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
              Información comercial
            </h3>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="source" className={labelClassName}>
                  Fuente del lead *
                </label>
                <select
                  id="source"
                  {...form.register('source')}
                  className={inputClassName}
                  disabled={isSubmitting}
                >
                  <option value="">Selecciona una fuente</option>
                  <option value="Website">Sitio web</option>
                  <option value="Social media">Redes sociales</option>
                  <option value="Referral">Referido</option>
                  <option value="Email campaign">Campaña de correo</option>
                  <option value="Cold call">Llamada en frío</option>
                  <option value="Event">Evento</option>
                  <option value="Other">Otro</option>
                </select>
                {errors.source && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.source.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="estimatedValue" className={labelClassName}>
                  Valor estimado (Q) *
                </label>
                <input
                  id="estimatedValue"
                  type="number"
                  min="0"
                  step="0.01"
                  {...form.register('estimatedValue', {
                    valueAsNumber: true,
                  })}
                  placeholder="0.00"
                  className={inputClassName}
                  disabled={isSubmitting}
                />
                {errors.estimatedValue && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.estimatedValue.message}
                  </p>
                )}
                <p className="mt-1 text-xs text-[#929DA5]">
                  Ingresa el valor en quetzales, con hasta dos decimales.
                </p>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="notes" className={labelClassName}>
                  Notas
                </label>
                <textarea
                  id="notes"
                  {...form.register('notes')}
                  rows={3}
                  placeholder="Información adicional sobre el prospecto..."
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

export { LeadFormDialog }
