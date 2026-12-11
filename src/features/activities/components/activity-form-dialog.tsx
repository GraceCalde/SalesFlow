import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ACTIVITY_TYPE } from '@/domain/enums/activity-type'
import type { Activity } from '@/domain/entities/activity'
import type { Customer } from '@/domain/entities/customer'
import type { Lead } from '@/domain/entities/lead'
import type { Opportunity } from '@/domain/entities/opportunity'
import type { User } from '@/domain/entities/user'
import {
  activitySchema,
  type ActivityFormInput,
  type ActivityFormValues,
} from '@/features/activities/schemas/activity.schema'

interface ActivityFormDialogProps {
  customers: Customer[]
  leads: Lead[]
  opportunities: Opportunity[]
  users: User[]
  onSubmit: (values: ActivityFormValues) => void | Promise<void>
  onCancel: () => void
  isSubmitting?: boolean
  initialValues?: Activity
  title?: string
  submitLabel?: string
}

const inputClassName =
  'mt-1.5 w-full rounded-lg border border-[#D9DEDF] bg-white px-3.5 py-2.5 text-sm text-[#263331] outline-none transition placeholder:text-[#929DA5] focus:border-[#3B5A70] focus:ring-2 focus:ring-[#3B5A70]/10 disabled:cursor-not-allowed disabled:bg-[#F1F2F1]'

const labelClassName = 'text-sm font-medium text-[#354441]'

function toDateTimeLocal(value?: string): string {
  if (!value) {
    return ''
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const offset = date.getTimezoneOffset() * 60_000

  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function ActivityFormDialog({
  customers,
  leads,
  opportunities,
  users,
  onSubmit,
  onCancel,
  isSubmitting = false,
  initialValues,
  title = 'Registrar actividad',
  submitLabel = 'Registrar actividad',
}: ActivityFormDialogProps) {
  const form = useForm<ActivityFormInput, unknown, ActivityFormValues>({
    resolver: zodResolver(activitySchema),
    defaultValues: {
      title: initialValues?.title ?? '',
      description: initialValues?.description ?? '',
      type: initialValues?.type ?? ACTIVITY_TYPE.TASK,
      assignedToId: initialValues?.assignedToId ?? '',
      customerId: initialValues?.customerId ?? '',
      leadId: initialValues?.leadId ?? '',
      opportunityId: initialValues?.opportunityId ?? '',
      dueDate: toDateTimeLocal(initialValues?.dueDate),
    },
  })

  const errors = form.formState.errors

  const customerField = form.register('customerId')
  const leadField = form.register('leadId')
  const opportunityField = form.register('opportunityId')

  function selectRelatedEntity(
    selectedField: 'customerId' | 'leadId' | 'opportunityId',
    value: string,
  ) {
    const fields = ['customerId', 'leadId', 'opportunityId'] as const

    fields.forEach((field) => {
      form.setValue(field, field === selectedField ? value : '', {
        shouldDirty: true,
        shouldValidate: true,
      })
    })
  }

  function handleRelatedEntityChange(
    field: 'customerId' | 'leadId' | 'opportunityId',
    value: string,
    onRegisteredChange: (event: React.ChangeEvent<HTMLSelectElement>) => void,
  ) {
    onRegisteredChange({
      target: { value },
    } as React.ChangeEvent<HTMLSelectElement>)

    selectRelatedEntity(field, value)
  }

  const selectedRelationCount = [
    form.watch('customerId'),
    form.watch('leadId'),
    form.watch('opportunityId'),
  ].filter(Boolean).length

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
        aria-labelledby="activity-form-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E4E8EA] bg-[#F7F5EF] shadow-2xl"
      >
        <div className="border-b border-[#E1E5E5] px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#929DA5]">
            Gestión comercial
          </p>

          <h2
            id="activity-form-title"
            className="mt-1 text-xl font-semibold text-[#29465B]"
          >
            {title}
          </h2>

          <p className="mt-1 text-sm text-[#68747A]">
            Organiza las tareas y los seguimientos del equipo comercial.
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
                  Título de la actividad *
                </label>
                <input
                  id="title"
                  {...form.register('title')}
                  placeholder="Ej. Llamar para dar seguimiento a la propuesta"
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
                  placeholder="Describe los detalles o instrucciones de la actividad..."
                  className={`${inputClassName} resize-y`}
                  disabled={isSubmitting}
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.description.message}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="type" className={labelClassName}>
                    Tipo de actividad *
                  </label>
                  <select
                    id="type"
                    {...form.register('type')}
                    className={inputClassName}
                    disabled={isSubmitting}
                  >
                    <option value={ACTIVITY_TYPE.CALL}>Llamada</option>
                    <option value={ACTIVITY_TYPE.MEETING}>Reunión</option>
                    <option value={ACTIVITY_TYPE.TASK}>Tarea</option>
                    <option value={ACTIVITY_TYPE.EMAIL}>
                      Correo electrónico
                    </option>
                  </select>
                  {errors.type && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.type.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="dueDate" className={labelClassName}>
                    Fecha y hora límite *
                  </label>
                  <input
                    id="dueDate"
                    type="datetime-local"
                    {...form.register('dueDate')}
                    className={inputClassName}
                    disabled={isSubmitting}
                  />
                  {errors.dueDate && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.dueDate.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#29465B]">
              Relación comercial
            </h3>

            <p className="mt-1 text-xs text-[#68747A]">
              Selecciona una sola entidad para relacionar esta actividad.
            </p>

            <div className="mt-3 space-y-4">
              <div>
                <label htmlFor="customerId" className={labelClassName}>
                  Cliente
                </label>
                <select
                  id="customerId"
                  {...customerField}
                  onChange={(event) =>
                    handleRelatedEntityChange(
                      'customerId',
                      event.target.value,
                      customerField.onChange,
                    )
                  }
                  className={inputClassName}
                  disabled={isSubmitting}
                >
                  <option value="">Sin cliente</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.companyName ||
                        `${customer.firstName} ${customer.lastName}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="leadId" className={labelClassName}>
                  Prospecto (lead)
                </label>
                <select
                  id="leadId"
                  {...leadField}
                  onChange={(event) =>
                    handleRelatedEntityChange(
                      'leadId',
                      event.target.value,
                      leadField.onChange,
                    )
                  }
                  className={inputClassName}
                  disabled={isSubmitting}
                >
                  <option value="">Sin prospecto</option>
                  {leads.map((lead) => (
                    <option key={lead.id} value={lead.id}>
                      {lead.firstName} {lead.lastName}
                      {lead.companyName ? ` · ${lead.companyName}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="opportunityId" className={labelClassName}>
                  Oportunidad
                </label>
                <select
                  id="opportunityId"
                  {...opportunityField}
                  onChange={(event) =>
                    handleRelatedEntityChange(
                      'opportunityId',
                      event.target.value,
                      opportunityField.onChange,
                    )
                  }
                  className={inputClassName}
                  disabled={isSubmitting}
                >
                  <option value="">Sin oportunidad</option>
                  {opportunities.map((opportunity) => (
                    <option key={opportunity.id} value={opportunity.id}>
                      {opportunity.title}
                    </option>
                  ))}
                </select>
              </div>

              {selectedRelationCount === 0 && (
                <p className="text-xs text-amber-700">
                  Debes seleccionar un cliente, prospecto u oportunidad.
                </p>
              )}

              {selectedRelationCount > 1 && (
                <p className="text-xs text-red-600">
                  Solo puedes seleccionar una entidad relacionada.
                </p>
              )}

              {errors.customerId && (
                <p className="text-xs text-red-600">
                  {errors.customerId.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#29465B]">
              Asignación
            </h3>

            <div className="mt-3">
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
                Si no seleccionas un responsable, se asignará automáticamente
                un usuario activo.
              </p>
              {errors.assignedToId && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.assignedToId.message}
                </p>
              )}
              {users.length === 0 && (
                <p className="mt-1 text-xs text-amber-700">
                  No hay usuarios activos disponibles para asignar actividades.
                </p>
              )}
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
              disabled={isSubmitting || users.length === 0}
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

export { ActivityFormDialog }
