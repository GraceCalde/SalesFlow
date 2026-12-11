import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  Ban,
  Building2,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Eye,
  ListTodo,
  Mail,
  Pencil,
  Phone,
  Play,
  Plus,
  RotateCcw,
  Search,
  Users,
  X,
} from 'lucide-react'
import type { Activity } from '@/domain/entities/activity'
import { ACTIVITY_STATUS } from '@/domain/enums/activity-status'
import type { ActivityStatus } from '@/domain/enums/activity-status'
import { ACTIVITY_TYPE } from '@/domain/enums/activity-type'
import type { ActivityType } from '@/domain/enums/activity-type'
import {
  createActivity,
  getActivities,
  getOverdueActivities,
  updateActivity,
  updateActivityStatus,
} from '@/features/activities/services/activity.service'
import { getActivityFormOptions } from '@/features/activities/services/activity-options.service'
import { ActivityFormDialog } from '@/features/activities/components/activity-form-dialog'
import type { ActivityFormValues } from '@/features/activities/schemas/activity.schema'

const statusLabels: Record<ActivityStatus, string> = {
  [ACTIVITY_STATUS.PENDING]: 'Pendiente',
  [ACTIVITY_STATUS.IN_PROGRESS]: 'En progreso',
  [ACTIVITY_STATUS.COMPLETED]: 'Completada',
  [ACTIVITY_STATUS.CANCELLED]: 'Cancelada',
}

const statusStyles: Record<ActivityStatus, string> = {
  [ACTIVITY_STATUS.PENDING]: 'bg-amber-50 text-amber-700',
  [ACTIVITY_STATUS.IN_PROGRESS]: 'bg-sky-50 text-sky-700',
  [ACTIVITY_STATUS.COMPLETED]: 'bg-emerald-50 text-emerald-700',
  [ACTIVITY_STATUS.CANCELLED]: 'bg-[#EAEEF0] text-[#59636A]',
}

const typeLabels: Record<ActivityType, string> = {
  [ACTIVITY_TYPE.CALL]: 'Llamada',
  [ACTIVITY_TYPE.MEETING]: 'Reunión',
  [ACTIVITY_TYPE.TASK]: 'Tarea',
  [ACTIVITY_TYPE.EMAIL]: 'Correo electrónico',
}

const typeIcons: Record<ActivityType, typeof Phone> = {
  [ACTIVITY_TYPE.CALL]: Phone,
  [ACTIVITY_TYPE.MEETING]: Users,
  [ACTIVITY_TYPE.TASK]: ListTodo,
  [ACTIVITY_TYPE.EMAIL]: Mail,
}

const statuses: ActivityStatus[] = [
  ACTIVITY_STATUS.PENDING,
  ACTIVITY_STATUS.IN_PROGRESS,
  ACTIVITY_STATUS.COMPLETED,
  ACTIVITY_STATUS.CANCELLED,
]

const types: ActivityType[] = [
  ACTIVITY_TYPE.CALL,
  ACTIVITY_TYPE.MEETING,
  ACTIVITY_TYPE.TASK,
  ACTIVITY_TYPE.EMAIL,
]

function formatDate(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Fecha no disponible'
  }

  return date.toLocaleDateString('es-GT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function formatDateTime(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Fecha no disponible'
  }

  return date.toLocaleString('es-GT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function isActivityOverdue(activity: Activity): boolean {
  const isOpen =
    activity.status === ACTIVITY_STATUS.PENDING ||
    activity.status === ACTIVITY_STATUS.IN_PROGRESS

  return isOpen && Date.parse(activity.dueDate) < Date.now()
}

export function ActivitiesPage() {
  const [search, setSearch] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedType, setSelectedType] = useState('all')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null)
  const [viewingActivity, setViewingActivity] = useState<Activity | null>(null)

  const queryClient = useQueryClient()

  const {
    data: activities = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ['activities', search],
    queryFn: () => getActivities(search),
  })

  const { data: allActivities = [] } = useQuery({
    queryKey: ['activities', 'summary'],
    queryFn: () => getActivities(),
  })

  const { data: formOptions } = useQuery({
    queryKey: ['activities', 'form-options'],
    queryFn: () => getActivityFormOptions(),
  })

  const createMutation = useMutation({
    mutationFn: async (values: ActivityFormValues) =>
      createActivity({
        ...values,
        type: values.type as ActivityType,
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['activities'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ])
      setIsFormOpen(false)
      toast.success('Actividad registrada correctamente.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'No fue posible registrar la actividad.')
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      values,
    }: {
      id: string
      values: ActivityFormValues
    }) =>
      updateActivity(id, {
        ...values,
        type: values.type as ActivityType,
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['activities'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ])
      setIsFormOpen(false)
      setEditingActivity(null)
      setViewingActivity(null)
      toast.success('Actividad actualizada correctamente.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'No fue posible actualizar la actividad.')
    },
  })

  const statusMutation = useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string
      status: ActivityStatus
    }) => updateActivityStatus(id, status),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['activities'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ])
      setViewingActivity(null)
      toast.success('Estado de la actividad actualizado.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'No fue posible actualizar el estado.')
    },
  })

  function handleCreateClick() {
    setEditingActivity(null)
    setViewingActivity(null)
    setIsFormOpen(true)
  }

  function handleEditClick(activity: Activity) {
    setViewingActivity(null)
    setEditingActivity(activity)
    setIsFormOpen(true)
  }

  function handleCancelForm() {
    setIsFormOpen(false)
    setEditingActivity(null)
  }

  function handleSaveActivity(values: ActivityFormValues) {
    if (editingActivity) {
      updateMutation.mutate({
        id: editingActivity.id,
        values,
      })
      return
    }

    createMutation.mutate(values)
  }

  function handleStatusChange(activity: Activity, status: ActivityStatus) {
    if (activity.status === status) return

    statusMutation.mutate({
      id: activity.id,
      status,
    })
  }

  function getRelatedEntityName(activity: Activity): string {
    if (activity.customerId) {
      const customer = formOptions?.customers.find(
        (item) => item.id === activity.customerId,
      )

      return customer
        ? customer.companyName ||
            `${customer.firstName} ${customer.lastName}`
        : 'Cliente no disponible'
    }

    if (activity.leadId) {
      const lead = formOptions?.leads.find(
        (item) => item.id === activity.leadId,
      )

      return lead
        ? `${lead.firstName} ${lead.lastName}`
        : 'Prospecto no disponible'
    }

    if (activity.opportunityId) {
      const opportunity = formOptions?.opportunities.find(
        (item) => item.id === activity.opportunityId,
      )

      return opportunity?.title ?? 'Oportunidad no disponible'
    }

    return 'Sin relación'
  }

  function getRelatedEntityType(activity: Activity): string {
    if (activity.customerId) return 'Cliente'
    if (activity.leadId) return 'Prospecto'
    if (activity.opportunityId) return 'Oportunidad'
    return 'Sin relación'
  }

  function getUserName(userId: string): string {
    const user = formOptions?.users.find((item) => item.id === userId)

    if (user) {
      return `${user.firstName} ${user.lastName}`
    }

    return 'Responsable no disponible'
  }

  const pendingCount = allActivities.filter(
    (activity) => activity.status === ACTIVITY_STATUS.PENDING,
  ).length

  const inProgressCount = allActivities.filter(
    (activity) => activity.status === ACTIVITY_STATUS.IN_PROGRESS,
  ).length

  const completedCount = allActivities.filter(
    (activity) => activity.status === ACTIVITY_STATUS.COMPLETED,
  ).length

  const overdueCount = getOverdueActivities().length

  const filteredActivities = activities.filter((activity) => {
    const matchesStatus =
      selectedStatus === 'all' || activity.status === selectedStatus

    const matchesType =
      selectedType === 'all' || activity.type === selectedType

    return matchesStatus && matchesType
  })

  const isSubmitting =
    createMutation.isPending || updateMutation.isPending

  const isActivityClosed = (activity: Activity) =>
    activity.status === ACTIVITY_STATUS.COMPLETED ||
    activity.status === ACTIVITY_STATUS.CANCELLED

  const initialValues = editingActivity ?? undefined

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#929DA5] uppercase">
            Gestión comercial
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#29465B]">
            Gestión de actividades
          </h2>
          <p className="mt-2 text-sm text-[#777C78]">
            Organiza llamadas, reuniones, tareas y seguimientos de tu equipo
            comercial.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreateClick}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#29465B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#3B5A70]"
        >
          <Plus size={16} />
          Nueva actividad
        </button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-xl border border-[#E5E2D9] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#777C78]">
              Total de actividades
            </span>
            <div className="flex size-9 items-center justify-center rounded-lg bg-[#EAEEF0] text-[#29465B]">
              <ListTodo size={17} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#29465B]">
            {allActivities.length}
          </p>
          <p className="mt-1 text-xs text-[#929DA5]">
            Actividades registradas
          </p>
        </article>

        <article className="rounded-xl border border-[#E5E2D9] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#777C78]">
              Pendientes
            </span>
            <div className="flex size-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <Clock3 size={17} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#29465B]">
            {pendingCount}
          </p>
          <p className="mt-1 text-xs text-[#929DA5]">
            Esperando atención
          </p>
        </article>

        <article className="rounded-xl border border-[#E5E2D9] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#777C78]">
              En progreso
            </span>
            <div className="flex size-9 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <Play size={17} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#29465B]">
            {inProgressCount}
          </p>
          <p className="mt-1 text-xs text-[#929DA5]">
            En ejecución
          </p>
        </article>

        <article className="rounded-xl border border-[#E5E2D9] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#777C78]">
              Vencidas
            </span>
            <div className="flex size-9 items-center justify-center rounded-lg bg-red-50 text-red-600">
              <CircleAlert size={17} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#29465B]">
            {overdueCount}
          </p>
          <p className="mt-1 text-xs text-[#929DA5]">
            Requieren seguimiento
          </p>
        </article>
      </section>

      <section className="rounded-xl border border-[#E5E2D9] bg-white p-5">
        <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
          <div>
            <h3 className="text-sm font-semibold text-[#263331]">
              Registro de actividades
            </h3>
            <p className="mt-1 text-xs text-[#929DA5]">
              Consulta y administra las actividades del equipo comercial.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <div className="relative w-full sm:w-60">
              <Search
                size={16}
                className="absolute top-1/2 left-3 -translate-y-1/2 text-[#929DA5]"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar actividad..."
                aria-label="Buscar actividades"
                className="h-10 w-full rounded-lg border border-[#E5E2D9] bg-[#F7F5EF] pr-3 pl-9 text-sm text-[#354441] outline-none transition focus:border-[#29465B] focus:ring-2 focus:ring-[#29465B]/10"
              />
            </div>

            <select
              value={selectedStatus}
              onChange={(event) => setSelectedStatus(event.target.value)}
              aria-label="Filtrar por estado"
              className="h-10 rounded-lg border border-[#E5E2D9] bg-[#F7F5EF] px-3 text-sm text-[#354441] outline-none transition focus:border-[#29465B] focus:ring-2 focus:ring-[#29465B]/10"
            >
              <option value="all">Todos los estados</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {statusLabels[status]}
                </option>
              ))}
            </select>

            <select
              value={selectedType}
              onChange={(event) => setSelectedType(event.target.value)}
              aria-label="Filtrar por tipo"
              className="h-10 rounded-lg border border-[#E5E2D9] bg-[#F7F5EF] px-3 text-sm text-[#354441] outline-none transition focus:border-[#29465B] focus:ring-2 focus:ring-[#29465B]/10"
            >
              <option value="all">Todos los tipos</option>
              {types.map((type) => (
                <option key={type} value={type}>
                  {typeLabels[type]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 border-b border-[#E5E2D9] pb-4">
          <div className="flex size-8 items-center justify-center rounded-lg bg-[#EAEEF0] text-[#29465B]">
            <Building2 size={16} />
          </div>
          <span className="text-sm font-medium text-[#46535D]">
            {isPending
              ? 'Consultando...'
              : `${filteredActivities.length} actividades`}
          </span>
        </div>

        {isPending ? (
          <div className="space-y-3 py-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-16 animate-pulse rounded-lg bg-[#F0EEE7]"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-red-600">
              No fue posible cargar las actividades.
            </p>
            <p className="mt-1 text-xs text-[#929DA5]">
              Comprueba la persistencia local e intenta nuevamente.
            </p>
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="py-14 text-center">
            <ListTodo
              size={30}
              className="mx-auto text-[#B0B8BD]"
              strokeWidth={1.5}
            />
            <p className="mt-3 text-sm font-medium text-[#59636A]">
              {search || selectedStatus !== 'all' || selectedType !== 'all'
                ? 'No se encontraron actividades'
                : 'Todavía no hay actividades registradas'}
            </p>
            <p className="mt-1 text-xs text-[#929DA5]">
              {search || selectedStatus !== 'all' || selectedType !== 'all'
                ? 'Prueba con otros criterios de búsqueda o filtros.'
                : 'Las nuevas actividades aparecerán en este registro.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead>
                <tr className="text-[11px] font-semibold tracking-wide text-[#777C78] uppercase">
                  <th className="px-3 py-4">Actividad</th>
                  <th className="px-3 py-4">Relación comercial</th>
                  <th className="px-3 py-4">Responsable</th>
                  <th className="px-3 py-4">Fecha límite</th>
                  <th className="px-3 py-4">Estado</th>
                  <th className="px-3 py-4 text-right">Acciones</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5E2D9]">
                {filteredActivities.map((activity) => {
                  const TypeIcon = typeIcons[activity.type]
                  const overdue = isActivityOverdue(activity)
                  const closed = isActivityClosed(activity)

                  return (
                    <tr
                      key={activity.id}
                      className="transition-colors hover:bg-[#FAF9F6]"
                    >
                      <td className="px-3 py-4">
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#EAEEF0] text-[#29465B]">
                            <TypeIcon size={16} />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-[#354441]">
                              {activity.title}
                            </p>
                            <p className="mt-1 text-xs text-[#929DA5]">
                              {typeLabels[activity.type]}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <div>
                          <p className="text-xs font-medium text-[#46535D]">
                            {getRelatedEntityName(activity)}
                          </p>
                          <p className="mt-1 text-[11px] text-[#929DA5]">
                            {getRelatedEntityType(activity)}
                          </p>
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <span className="text-xs text-[#59636A]">
                          {getUserName(activity.assignedToId)}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <div>
                          <p
                            className={`text-xs font-medium ${overdue ? 'text-red-600' : 'text-[#59636A]'}`}
                          >
                            {formatDate(activity.dueDate)}
                          </p>
                          <p className="mt-1 text-[11px] text-[#929DA5]">
                            {new Date(activity.dueDate).toLocaleTimeString(
                              'es-GT',
                              {
                                hour: '2-digit',
                                minute: '2-digit',
                              },
                            )}
                          </p>
                          {overdue && (
                            <span className="mt-1 inline-flex text-[10px] font-semibold text-red-600">
                              Vencida
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[activity.status]}`}
                        >
                          {statusLabels[activity.status]}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingActivity(activity)}
                            aria-label={`Ver ${activity.title}`}
                            title="Ver detalles"
                            className="inline-flex size-9 items-center justify-center rounded-lg text-[#59636A] transition hover:bg-[#EAEEF0] hover:text-[#29465B]"
                          >
                            <Eye size={16} />
                          </button>

                          {!closed && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleEditClick(activity)}
                                aria-label={`Editar ${activity.title}`}
                                title="Editar actividad"
                                className="inline-flex size-9 items-center justify-center rounded-lg text-[#59636A] transition hover:bg-[#EAEEF0] hover:text-[#29465B]"
                              >
                                <Pencil size={16} />
                              </button>

                              {activity.status === ACTIVITY_STATUS.PENDING && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleStatusChange(
                                      activity,
                                      ACTIVITY_STATUS.IN_PROGRESS,
                                    )
                                  }
                                  disabled={statusMutation.isPending}
                                  aria-label={`Iniciar ${activity.title}`}
                                  title="Iniciar actividad"
                                  className="inline-flex size-9 items-center justify-center rounded-lg text-sky-700 transition hover:bg-sky-50 disabled:opacity-50"
                                >
                                  <Play size={16} />
                                </button>
                              )}

                              {activity.status === ACTIVITY_STATUS.IN_PROGRESS && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleStatusChange(
                                      activity,
                                      ACTIVITY_STATUS.PENDING,
                                    )
                                  }
                                  disabled={statusMutation.isPending}
                                  aria-label={`Devolver a pendiente ${activity.title}`}
                                  title="Devolver a pendiente"
                                  className="inline-flex size-9 items-center justify-center rounded-lg text-amber-700 transition hover:bg-amber-50 disabled:opacity-50"
                                >
                                  <RotateCcw size={16} />
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(
                                    activity,
                                    ACTIVITY_STATUS.COMPLETED,
                                  )
                                }
                                disabled={statusMutation.isPending}
                                aria-label={`Completar ${activity.title}`}
                                title="Completar actividad"
                                className="inline-flex size-9 items-center justify-center rounded-lg text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
                              >
                                <CheckCircle2 size={16} />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(
                                    activity,
                                    ACTIVITY_STATUS.CANCELLED,
                                  )
                                }
                                disabled={statusMutation.isPending}
                                aria-label={`Cancelar ${activity.title}`}
                                title="Cancelar actividad"
                                className="inline-flex size-9 items-center justify-center rounded-lg text-[#929DA5] transition hover:bg-[#EAEEF0] hover:text-[#59636A] disabled:opacity-50"
                              >
                                <Ban size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-xl border border-[#E5E2D9] bg-white p-5">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={17} className="text-emerald-700" />
            <h3 className="text-sm font-semibold text-[#354441]">
              Actividades completadas
            </h3>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#29465B]">
            {completedCount}
          </p>
          <p className="mt-1 text-xs text-[#929DA5]">
            Seguimientos finalizados correctamente
          </p>
        </article>

        <article className="rounded-xl border border-[#E5E2D9] bg-white p-5">
          <div className="flex items-center gap-2">
            <CircleAlert size={17} className="text-red-600" />
            <h3 className="text-sm font-semibold text-[#354441]">
              Seguimientos vencidos
            </h3>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#29465B]">
            {overdueCount}
          </p>
          <p className="mt-1 text-xs text-[#929DA5]">
            Actividades abiertas cuya fecha límite ya pasó
          </p>
        </article>
      </section>

      {viewingActivity && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#192D35]/45 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setViewingActivity(null)
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="activity-detail-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E5E2D9] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#929DA5] uppercase">
                  Información de la actividad
                </p>
                <h3
                  id="activity-detail-title"
                  className="mt-2 text-xl font-semibold text-[#29465B]"
                >
                  {viewingActivity.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setViewingActivity(null)}
                aria-label="Cerrar detalles"
                className="rounded-lg p-2 text-[#929DA5] transition hover:bg-[#F0EEE7] hover:text-[#29465B]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusStyles[viewingActivity.status]}`}
              >
                {statusLabels[viewingActivity.status]}
              </span>
              <span className="inline-flex rounded-full bg-[#EAEEF0] px-3 py-1 text-xs font-medium text-[#59636A]">
                {typeLabels[viewingActivity.type]}
              </span>
              {isActivityOverdue(viewingActivity) && (
                <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
                  Vencida
                </span>
              )}
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#929DA5]">Entidad relacionada</p>
                <p className="mt-1 text-sm text-[#354441]">
                  {getRelatedEntityName(viewingActivity)}
                </p>
                <p className="mt-1 text-xs text-[#929DA5]">
                  {getRelatedEntityType(viewingActivity)}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#929DA5]">Responsable</p>
                <p className="mt-1 text-sm text-[#354441]">
                  {getUserName(viewingActivity.assignedToId)}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#929DA5]">Fecha límite</p>
                <p className="mt-1 flex items-center gap-2 text-sm text-[#354441]">
                  <CalendarDays size={14} className="text-[#929DA5]" />
                  {formatDateTime(viewingActivity.dueDate)}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#929DA5]">Fecha de registro</p>
                <p className="mt-1 text-sm text-[#354441]">
                  {formatDate(viewingActivity.createdAt)}
                </p>
              </div>

              {viewingActivity.completedAt && (
                <div>
                  <p className="text-xs text-[#929DA5]">Fecha de finalización</p>
                  <p className="mt-1 text-sm text-[#354441]">
                    {formatDateTime(viewingActivity.completedAt)}
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs text-[#929DA5]">Última actualización</p>
                <p className="mt-1 text-sm text-[#354441]">
                  {formatDate(viewingActivity.updatedAt)}
                </p>
              </div>
            </div>

            {viewingActivity.description && (
              <div className="mt-5 rounded-lg bg-[#F7F5EF] p-4">
                <p className="text-xs font-medium text-[#59636A]">
                  Descripción
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#354441]">
                  {viewingActivity.description}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 border-t border-[#E5E2D9] pt-5 sm:flex-row sm:flex-wrap sm:justify-end">
              <button
                type="button"
                onClick={() => setViewingActivity(null)}
                className="rounded-lg border border-[#E5E2D9] px-4 py-2.5 text-sm font-medium text-[#59636A] transition hover:bg-[#F7F5EF]"
              >
                Cerrar
              </button>

              {!isActivityClosed(viewingActivity) && (
                <>
                  <button
                    type="button"
                    onClick={() => handleEditClick(viewingActivity)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E5E2D9] px-4 py-2.5 text-sm font-medium text-[#46535D] transition hover:bg-[#F7F5EF]"
                  >
                    <Pencil size={15} />
                    Editar
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleStatusChange(
                        viewingActivity,
                        ACTIVITY_STATUS.COMPLETED,
                      )
                    }
                    disabled={statusMutation.isPending}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#29465B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#3B5A70] disabled:opacity-50"
                  >
                    <CheckCircle2 size={15} />
                    Completar
                  </button>
                </>
              )}
            </div>
          </section>
        </div>
      )}

      {isFormOpen && (
        <ActivityFormDialog
          key={editingActivity?.id ?? 'new-activity'}
          customers={formOptions?.customers ?? []}
          leads={formOptions?.leads ?? []}
          opportunities={formOptions?.opportunities ?? []}
          users={formOptions?.users ?? []}
          initialValues={initialValues}
          title={
            editingActivity
              ? 'Editar actividad'
              : 'Registrar nueva actividad'
          }
          submitLabel={
            editingActivity ? 'Guardar cambios' : 'Registrar actividad'
          }
          onSubmit={handleSaveActivity}
          onCancel={handleCancelForm}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  )
}
