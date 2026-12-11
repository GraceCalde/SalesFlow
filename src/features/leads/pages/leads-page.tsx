import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  Building2,
  CheckCircle2,
  Eye,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Target,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import type { Lead } from '@/domain/entities/lead'
import { LEAD_STATUS } from '@/domain/enums/lead-status'
import type { LeadStatus } from '@/domain/enums/lead-status'
import {
  convertLeadToCustomer,
  createLead,
  getLeads,
  updateLead,
  updateLeadStatus,
} from '@/features/leads/services/lead.service'
import { LeadFormDialog } from '@/features/leads/components/lead-form-dialog'
import type { LeadFormValues } from '@/features/leads/schemas/lead.schema'
import { formatMoney } from '@/domain/value-objects/money'

const statusLabels: Record<LeadStatus, string> = {
  [LEAD_STATUS.NEW]: 'Nuevo',
  [LEAD_STATUS.CONTACTED]: 'Contactado',
  [LEAD_STATUS.QUALIFIED]: 'Calificado',
  [LEAD_STATUS.UNQUALIFIED]: 'No calificado',
  [LEAD_STATUS.CONVERTED]: 'Convertido',
}

const statusStyles: Record<LeadStatus, string> = {
  [LEAD_STATUS.NEW]: 'bg-sky-50 text-sky-700',
  [LEAD_STATUS.CONTACTED]: 'bg-amber-50 text-amber-700',
  [LEAD_STATUS.QUALIFIED]: 'bg-emerald-50 text-emerald-700',
  [LEAD_STATUS.UNQUALIFIED]: 'bg-[#EAEEF0] text-[#59636A]',
  [LEAD_STATUS.CONVERTED]: 'bg-[#E8EDF2] text-[#29465B]',
}

const availableStatuses: LeadStatus[] = [
  LEAD_STATUS.NEW,
  LEAD_STATUS.CONTACTED,
  LEAD_STATUS.QUALIFIED,
  LEAD_STATUS.UNQUALIFIED,
]

export function LeadsPage() {
  const [search, setSearch] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [viewingLead, setViewingLead] = useState<Lead | null>(null)
  const [leadToConvert, setLeadToConvert] = useState<Lead | null>(null)

  const queryClient = useQueryClient()

  const {
    data: leads = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ['leads', search],
    queryFn: () => getLeads(search),
  })

  const { data: allLeads = [] } = useQuery({
    queryKey: ['leads', 'summary'],
    queryFn: () => getLeads(),
  })

  const createMutation = useMutation({
    mutationFn: async (values: LeadFormValues) => createLead(values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['leads'] })
      setIsFormOpen(false)
      toast.success('Lead registrado correctamente.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'No fue posible registrar el lead.')
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      values,
    }: {
      id: string
      values: LeadFormValues
    }) => updateLead(id, values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['leads'] })
      setIsFormOpen(false)
      setEditingLead(null)
      setViewingLead(null)
      toast.success('Lead actualizado correctamente.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'No fue posible actualizar el lead.')
    },
  })

  const statusMutation = useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string
      status: LeadStatus
    }) => updateLeadStatus(id, status),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['leads'] })
      toast.success('Estado del lead actualizado.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'No fue posible actualizar el estado.')
    },
  })

  const convertMutation = useMutation({
    mutationFn: async (leadId: string) => convertLeadToCustomer(leadId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['leads'] }),
        queryClient.invalidateQueries({ queryKey: ['customers'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ])
      setLeadToConvert(null)
      setViewingLead(null)
      toast.success('Lead convertido en cliente correctamente.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'No fue posible convertir el lead.')
    },
  })

  function handleCreateClick() {
    setEditingLead(null)
    setViewingLead(null)
    setIsFormOpen(true)
  }

  function handleEditClick(lead: Lead) {
    setViewingLead(null)
    setEditingLead(lead)
    setIsFormOpen(true)
  }

  function handleCancelForm() {
    setIsFormOpen(false)
    setEditingLead(null)
  }

  function handleSaveLead(values: LeadFormValues) {
    if (editingLead) {
      updateMutation.mutate({
        id: editingLead.id,
        values,
      })
      return
    }

    createMutation.mutate(values)
  }

  function handleStatusChange(lead: Lead, status: LeadStatus) {
    if (lead.status === status) return
    statusMutation.mutate({ id: lead.id, status })
  }

  const initialValues: LeadFormValues | undefined = editingLead
    ? {
        firstName: editingLead.firstName,
        lastName: editingLead.lastName,
        companyName: editingLead.companyName ?? '',
        email: editingLead.email,
        phone: editingLead.phone,
        source: editingLead.source,
        estimatedValue: editingLead.estimatedValue,
        assignedToId: editingLead.assignedToId,
        notes: editingLead.notes ?? '',
      }
    : undefined

  const isSubmitting =
    createMutation.isPending || updateMutation.isPending

  const countByStatus = (status: LeadStatus) =>
    allLeads.filter((lead) => lead.status === status).length

  const qualifiedLeads = countByStatus(LEAD_STATUS.QUALIFIED)
  const convertedLeads = countByStatus(LEAD_STATUS.CONVERTED)

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#929DA5] uppercase">
            Gestión comercial
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#29465B]">
            Gestión de prospectos
          </h2>
          <p className="mt-2 text-sm text-[#777C78]">
            Organiza tus oportunidades iniciales y acompaña cada prospecto durante el proceso comercial.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreateClick}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#29465B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#3B5A70]"
        >
          <Plus size={16} />
          Nuevo lead
        </button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-xl border border-[#E5E2D9] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#777C78]">
              Total de leads
            </span>
            <div className="flex size-9 items-center justify-center rounded-lg bg-[#EAEEF0] text-[#29465B]">
              <Users size={17} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#29465B]">
            {allLeads.length}
          </p>
          <p className="mt-1 text-xs text-[#929DA5]">
            Prospectos registrados
          </p>
        </article>

        <article className="rounded-xl border border-[#E5E2D9] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#777C78]">
              Nuevos
            </span>
            <div className="flex size-9 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <UserRound size={17} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#29465B]">
            {countByStatus(LEAD_STATUS.NEW)}
          </p>
          <p className="mt-1 text-xs text-[#929DA5]">
            Pendientes de contacto
          </p>
        </article>

        <article className="rounded-xl border border-[#E5E2D9] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#777C78]">
              Calificados
            </span>
            <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Target size={17} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#29465B]">
            {qualifiedLeads}
          </p>
          <p className="mt-1 text-xs text-[#929DA5]">
            Listos para convertirse
          </p>
        </article>

        <article className="rounded-xl border border-[#E5E2D9] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#777C78]">
              Convertidos
            </span>
            <div className="flex size-9 items-center justify-center rounded-lg bg-[#E8EDF2] text-[#29465B]">
              <CheckCircle2 size={17} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#29465B]">
            {convertedLeads}
          </p>
          <p className="mt-1 text-xs text-[#929DA5]">
            Leads registrados como clientes
          </p>
        </article>
      </section>

      <section className="rounded-xl border border-[#E5E2D9] bg-white p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-semibold text-[#263331]">
              Directorio de leads
            </h3>
            <p className="mt-1 text-xs text-[#929DA5]">
              Consulta, actualiza y da seguimiento a tus prospectos.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={16}
              className="absolute top-1/2 left-3 -translate-y-1/2 text-[#929DA5]"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar lead..."
              aria-label="Buscar leads"
              className="h-10 w-full rounded-lg border border-[#E5E2D9] bg-[#F7F5EF] pr-3 pl-9 text-sm text-[#354441] outline-none transition focus:border-[#29465B] focus:ring-2 focus:ring-[#29465B]/10"
            />
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 border-b border-[#E5E2D9] pb-4">
          <div className="flex size-8 items-center justify-center rounded-lg bg-[#EAEEF0] text-[#29465B]">
            <Users size={16} />
          </div>
          <span className="text-sm font-medium text-[#46535D]">
            {isPending ? 'Consultando...' : `${leads.length} leads`}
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
              No fue posible cargar los leads.
            </p>
            <p className="mt-1 text-xs text-[#929DA5]">
              Comprueba la persistencia local e intenta nuevamente.
            </p>
          </div>
        ) : leads.length === 0 ? (
          <div className="py-14 text-center">
            <Target
              size={30}
              className="mx-auto text-[#B0B8BD]"
              strokeWidth={1.5}
            />
            <p className="mt-3 text-sm font-medium text-[#59636A]">
              {search
                ? 'No se encontraron leads'
                : 'Todavía no hay leads registrados'}
            </p>
            <p className="mt-1 text-xs text-[#929DA5]">
              {search
                ? 'Prueba con otro nombre, empresa, correo o fuente.'
                : 'Los nuevos prospectos aparecerán en este directorio.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead>
                <tr className="text-[11px] font-semibold tracking-wide text-[#777C78] uppercase">
                  <th className="px-3 py-4">Prospecto</th>
                  <th className="px-3 py-4">Contacto</th>
                  <th className="px-3 py-4">Fuente</th>
                  <th className="px-3 py-4">Valor estimado</th>
                  <th className="px-3 py-4">Estado</th>
                  <th className="px-3 py-4 text-right">Acciones</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5E2D9]">
                {leads.map((lead) => {
                  const isConverted = lead.status === LEAD_STATUS.CONVERTED
                  const isQualified = lead.status === LEAD_STATUS.QUALIFIED
                  const displayName = `${lead.firstName} ${lead.lastName}`

                  return (
                    <tr
                      key={lead.id}
                      className="transition-colors hover:bg-[#FAF9F6]"
                    >
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EAEEF0] text-[#29465B]">
                            {lead.companyName ? (
                              <Building2 size={16} />
                            ) : (
                              <UserRound size={16} />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-[#354441]">
                              {lead.companyName || displayName}
                            </p>
                            {lead.companyName && (
                              <p className="mt-0.5 text-xs text-[#929DA5]">
                                {displayName}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 text-xs text-[#59636A]">
                            <Mail size={13} className="text-[#929DA5]" />
                            {lead.email}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-[#929DA5]">
                            <Phone size={13} />
                            {lead.phone}
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <span className="text-xs text-[#59636A]">
                          {lead.source}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <span className="text-xs font-medium text-[#354441]">
                          {formatMoney(lead.estimatedValue)}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <select
                          value={lead.status}
                          disabled={isConverted || statusMutation.isPending}
                          onChange={(event) =>
                            handleStatusChange(
                              lead,
                              event.target.value as LeadStatus,
                            )
                          }
                          aria-label={`Estado de ${displayName}`}
                          className={`rounded-full border-0 px-2.5 py-1.5 text-xs font-medium outline-none focus:ring-2 focus:ring-[#29465B]/15 disabled:cursor-not-allowed disabled:opacity-80 ${statusStyles[lead.status]}`}
                        >
                          {isConverted ? (
                            <option value={LEAD_STATUS.CONVERTED}>
                              Convertido
                            </option>
                          ) : (
                            availableStatuses.map((status) => (
                              <option key={status} value={status}>
                                {statusLabels[status]}
                              </option>
                            ))
                          )}
                        </select>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingLead(lead)}
                            aria-label={`Ver detalles de ${displayName}`}
                            title="Ver detalles"
                            className="inline-flex size-9 items-center justify-center rounded-lg text-[#59636A] transition hover:bg-[#EAEEF0] hover:text-[#29465B]"
                          >
                            <Eye size={16} />
                          </button>

                          {!isConverted && (
                            <button
                              type="button"
                              onClick={() => handleEditClick(lead)}
                              aria-label={`Editar ${displayName}`}
                              title="Editar lead"
                              className="inline-flex size-9 items-center justify-center rounded-lg text-[#59636A] transition hover:bg-[#EAEEF0] hover:text-[#29465B]"
                            >
                              <Pencil size={16} />
                            </button>
                          )}

                          {isQualified && (
                            <button
                              type="button"
                              onClick={() => setLeadToConvert(lead)}
                              aria-label={`Convertir ${displayName} en cliente`}
                              title="Convertir en cliente"
                              className="inline-flex size-9 items-center justify-center rounded-lg text-emerald-700 transition hover:bg-emerald-50"
                            >
                              <CheckCircle2 size={16} />
                            </button>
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

      {viewingLead && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#192D35]/45 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setViewingLead(null)
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-detail-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E5E2D9] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#929DA5] uppercase">
                  Información del prospecto
                </p>
                <h3
                  id="lead-detail-title"
                  className="mt-2 text-xl font-semibold text-[#29465B]"
                >
                  {viewingLead.companyName ||
                    `${viewingLead.firstName} ${viewingLead.lastName}`}
                </h3>
                {viewingLead.companyName && (
                  <p className="mt-1 text-sm text-[#777C78]">
                    {viewingLead.firstName} {viewingLead.lastName}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setViewingLead(null)}
                aria-label="Cerrar detalles"
                className="rounded-lg p-2 text-[#929DA5] transition hover:bg-[#F0EEE7] hover:text-[#29465B]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5">
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusStyles[viewingLead.status]}`}
              >
                {statusLabels[viewingLead.status]}
              </span>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#929DA5]">Correo electrónico</p>
                <p className="mt-1 break-all text-sm text-[#354441]">
                  {viewingLead.email}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#929DA5]">Teléfono</p>
                <p className="mt-1 text-sm text-[#354441]">
                  {viewingLead.phone}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#929DA5]">Fuente</p>
                <p className="mt-1 text-sm text-[#354441]">
                  {viewingLead.source}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#929DA5]">Valor estimado</p>
                <p className="mt-1 text-sm font-semibold text-[#29465B]">
                  {formatMoney(viewingLead.estimatedValue)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#929DA5]">Fecha de registro</p>
                <p className="mt-1 text-sm text-[#354441]">
                  {new Date(viewingLead.createdAt).toLocaleDateString('es-GT')}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#929DA5]">Última actualización</p>
                <p className="mt-1 text-sm text-[#354441]">
                  {new Date(viewingLead.updatedAt).toLocaleDateString('es-GT')}
                </p>
              </div>
            </div>

            {viewingLead.notes && (
              <div className="mt-5 rounded-lg bg-[#F7F5EF] p-4">
                <p className="text-xs font-medium text-[#59636A]">Notas</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#354441]">
                  {viewingLead.notes}
                </p>
              </div>
            )}

            {viewingLead.convertedCustomerId && (
              <div className="mt-5 rounded-lg border border-emerald-100 bg-emerald-50 p-4">
                <p className="text-sm font-medium text-emerald-800">
                  Este lead ya fue convertido en cliente.
                </p>
                <p className="mt-1 break-all text-xs text-emerald-700">
                  Referencia del cliente: {viewingLead.convertedCustomerId}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 border-t border-[#E5E2D9] pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setViewingLead(null)}
                className="rounded-lg border border-[#E5E2D9] px-4 py-2.5 text-sm font-medium text-[#59636A] transition hover:bg-[#F7F5EF]"
              >
                Cerrar
              </button>
              {viewingLead.status !== LEAD_STATUS.CONVERTED && (
                <button
                  type="button"
                  onClick={() => handleEditClick(viewingLead)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#29465B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#3B5A70]"
                >
                  <Pencil size={15} />
                  Editar lead
                </button>
              )}
            </div>
          </section>
        </div>
      )}

      {isFormOpen && (
        <LeadFormDialog
          key={editingLead?.id ?? 'new-lead'}
          initialValues={initialValues}
          title={editingLead ? 'Editar lead' : 'Registrar nuevo lead'}
          submitLabel={editingLead ? 'Guardar cambios' : 'Registrar lead'}
          onSubmit={handleSaveLead}
          onCancel={handleCancelForm}
          isSubmitting={isSubmitting}
        />
      )}

      {leadToConvert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#192D35]/45 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !convertMutation.isPending) {
              setLeadToConvert(null)
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-convert-title"
            className="w-full max-w-md rounded-2xl border border-[#E5E2D9] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 size={20} />
              </div>
              <button
                type="button"
                onClick={() => setLeadToConvert(null)}
                disabled={convertMutation.isPending}
                aria-label="Cerrar confirmación"
                className="rounded-lg p-2 text-[#929DA5] transition hover:bg-[#F0EEE7] hover:text-[#29465B]"
              >
                <X size={18} />
              </button>
            </div>

            <h3
              id="lead-convert-title"
              className="mt-5 text-lg font-semibold text-[#29465B]"
            >
              ¿Convertir lead en cliente?
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#59636A]">
              Vas a convertir a{' '}
              <strong>
                {leadToConvert.companyName ||
                  `${leadToConvert.firstName} ${leadToConvert.lastName}`}
              </strong>{' '}
              en un cliente de SalesFlow. Se creará su registro en la cartera de
              clientes y el lead conservará su historial como convertido.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setLeadToConvert(null)}
                disabled={convertMutation.isPending}
                className="rounded-lg border border-[#E5E2D9] px-4 py-2.5 text-sm font-medium text-[#59636A] transition hover:bg-[#F7F5EF] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => convertMutation.mutate(leadToConvert.id)}
                disabled={convertMutation.isPending}
                className="rounded-lg bg-[#29465B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#3B5A70] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {convertMutation.isPending
                  ? 'Convirtiendo...'
                  : 'Sí, convertir en cliente'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
