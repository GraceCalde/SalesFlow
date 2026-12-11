import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { Customer } from '@/domain/entities/customer'
import type { User } from '@/domain/entities/user'
import {
  opportunitySchema,
  type OpportunityFormInput,
  type OpportunityFormValues,
} from '@/features/opportunities/schemas/opportunity.schema'

interface OpportunityFormDialogProps {
  customers: Customer[]
  users: User[]
  onSubmit: (values: OpportunityFormValues) => void | Promise<void>
  onCancel: () => void
  isSubmitting?: boolean
  initialValues?: OpportunityFormValues
  title?: string
  submitLabel?: string
}

const inputClassName =
  'mt-1.5 w-full rounded-lg border border-[#D9DEDF] bg-white px-3.5 py-2.5 text-sm text-[#263331] outline-none transition placeholder:text-[#929DA5] focus:border-[#3B5A70] focus:ring-2 focus:ring-[#3B5A70]/10 disabled:cursor-not-allowed disabled:bg-[#F1F2F1]'

const labelClassName = 'text-sm font-medium text-[#354441]'

function OpportunityFormDialog({
  customers,
  users,
  onSubmit,
  onCancel,
  isSubmitting = false,
  initialValues,
  title = 'Registrar oportunidad',
  submitLabel = 'Registrar oportunidad',
}: OpportunityFormDialogProps) {
  const form = useForm<OpportunityFormInput, unknown, OpportunityFormValues>({
    resolver: zodResolver(opportunitySchema),
    defaultValues: {
      title: initialValues?.title ?? '',
      description: initialValues?.description ?? '',
      customerId: initialValues?.customerId ?? '',
      assignedToId: initialValues?.assignedToId ?? '',
      estimatedValue:
        initialValues?.estimatedValue !== undefined
          ? initialValues.estimatedValue / 100
          : 0,
      probability: initialValues?.probability ?? 20,
      expectedCloseDate: initialValues?.expectedCloseDate ?? '',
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
        aria-labelledby="opportunity-form-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E4E8EA] bg-[#F7F5EF] shadow-2xl"
      >
        <div className="border-b border-[#E1E5E5] px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#929DA5]">
            Gestión comercial
          </p>

          <h2
            id="opportunity-form-title"
            className="mt-1 text-xl font-semibold text-[#29465B]"
          >
            {title}
          </h2>

          <p className="mt-1 text-sm text-[#68747A]">
            Define los datos comerciales, el cliente y el responsable de esta
            oportunidad.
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

            <div className="mt-3 space-y-4">
              <div>
                <label htmlFor="title" className={labelClassName}>
                  Título de la oportunidad *
                </label>
                <input
                  id="title"
                  {...form.register('title')}
                  placeholder="Ej. Implementación de sistema CRM"
                  className={inputClassName}
                  disabled={isSubmitting}
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="description" className={labelClassName}>
                  Descripción
                </label>
                <textarea
                  id="description"
                  {...form.register('description')}
                  rows={3}
                  placeholder="Describe el alcance o los detalles de la oportunidad..."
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
              Relaciones comerciales
            </h3>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="customerId" className={labelClassName}>
                  Cliente *
                </label>
                <select
                  id="customerId"
                  {...form.register('customerId')}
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
                    No hay clientes activos disponibles. Registra o activa un
                    cliente antes de continuar.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="assignedToId" className={labelClassName}>
                  Responsable
                </label>
                <select
                  id="assignedToId"
                  {...form.register('assignedToId')}
                  className={inputClassName}
                  disabled={isSubmitting}
                >
                  <option value="">Asignación automática</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.firstName} {user.lastName}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-[#929DA5]">
                  Si no seleccionas uno, se asignará automáticamente un
                  usuario activo.
                </p>
                {errors.assignedToId && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.assignedToId.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#29465B]">
              Proyección comercial
            </h3>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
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
                  Ingresa el importe en quetzales, con hasta dos decimales.
                </p>
              </div>

              <div>
                <label htmlFor="expectedCloseDate" className={labelClassName}>
                  Fecha estimada de cierre *
                </label>
                <input
                  id="expectedCloseDate"
                  type="date"
                  {...form.register('expectedCloseDate')}
                  className={inputClassName}
                  disabled={isSubmitting}
                />
                {errors.expectedCloseDate && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.expectedCloseDate.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="probability" className={labelClassName}>
                    Probabilidad de cierre *
                  </label>
                  <span className="text-sm font-semibold text-[#29465B]">
                    {form.watch('probability')}%
                  </span>
                </div>

                <input
                  id="probability"
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  {...form.register('probability', {
                    valueAsNumber: true,
                  })}
                  className="mt-3 w-full accent-[#3B5A70]"
                  disabled={isSubmitting}
                />

                <div className="flex justify-between text-xs text-[#929DA5]">
                  <span>0% · Sin probabilidad</span>
                  <span>100% · Cierre seguro</span>
                </div>

                {errors.probability && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.probability.message}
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
              disabled={isSubmitting || customers.length === 0}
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

export { OpportunityFormDialog }
