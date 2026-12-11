import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Eye,
  Handshake,
  Pencil,
  Plus,
  Search,
  Target,
  TrendingUp,
  X,
} from 'lucide-react'
import type { Opportunity } from '@/domain/entities/opportunity'
import { OPPORTUNITY_STAGE } from '@/domain/enums/opportunity-stage'
import type { OpportunityStage } from '@/domain/enums/opportunity-stage'
import { canTransitionOpportunity } from '@/domain/rules/opportunity.rules'
import {
  createOpportunity,
  getOpportunities,
  getPipelineValue,
  updateOpportunity,
  updateOpportunityStage,
} from '@/features/opportunities/services/opportunity.service'
import { getOpportunityFormOptions } from '@/features/opportunities/services/opportunity-options.service'
import { OpportunityFormDialog } from '@/features/opportunities/components/opportunity-form-dialog'
import type { OpportunityFormValues } from '@/features/opportunities/schemas/opportunity.schema'
import { formatMoney } from '@/domain/value-objects/money'

const stageLabels: Record<OpportunityStage, string> = {
  [OPPORTUNITY_STAGE.PROSPECTING]: 'Prospección',
  [OPPORTUNITY_STAGE.QUALIFICATION]: 'Calificación',
  [OPPORTUNITY_STAGE.PROPOSAL]: 'Propuesta',
  [OPPORTUNITY_STAGE.NEGOTIATION]: 'Negociación',
  [OPPORTUNITY_STAGE.WON]: 'Ganada',
  [OPPORTUNITY_STAGE.LOST]: 'Perdida',
}

const stageStyles: Record<OpportunityStage, string> = {
  [OPPORTUNITY_STAGE.PROSPECTING]: 'bg-sky-50 text-sky-700',
  [OPPORTUNITY_STAGE.QUALIFICATION]: 'bg-indigo-50 text-indigo-700',
  [OPPORTUNITY_STAGE.PROPOSAL]: 'bg-amber-50 text-amber-700',
  [OPPORTUNITY_STAGE.NEGOTIATION]: 'bg-violet-50 text-violet-700',
  [OPPORTUNITY_STAGE.WON]: 'bg-emerald-50 text-emerald-700',
  [OPPORTUNITY_STAGE.LOST]: 'bg-[#EAEEF0] text-[#59636A]',
}

const stages: OpportunityStage[] = [
  OPPORTUNITY_STAGE.PROSPECTING,
  OPPORTUNITY_STAGE.QUALIFICATION,
  OPPORTUNITY_STAGE.PROPOSAL,
  OPPORTUNITY_STAGE.NEGOTIATION,
  OPPORTUNITY_STAGE.WON,
  OPPORTUNITY_STAGE.LOST,
]

export function OpportunitiesPage() {
  const [search, setSearch] = useState('')
  const [selectedStage, setSelectedStage] = useState('all')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingOpportunity, setEditingOpportunity] =
    useState<Opportunity | null>(null)
  const [viewingOpportunity, setViewingOpportunity] =
    useState<Opportunity | null>(null)
  const [opportunityToLose, setOpportunityToLose] =
    useState<Opportunity | null>(null)
  const [lostReason, setLostReason] = useState('')

  const queryClient = useQueryClient()

  const {
    data: opportunities = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ['opportunities', search],
    queryFn: () => getOpportunities(search),
  })

  const { data: allOpportunities = [] } = useQuery({
    queryKey: ['opportunities', 'summary'],
    queryFn: () => getOpportunities(),
  })

  const { data: formOptions } = useQuery({
    queryKey: ['opportunities', 'form-options'],
    queryFn: () => getOpportunityFormOptions(),
  })

  const createMutation = useMutation({
    mutationFn: async (values: OpportunityFormValues) =>
      createOpportunity(values),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['opportunities'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ])
      setIsFormOpen(false)
      toast.success('Oportunidad registrada correctamente.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'No fue posible registrar la oportunidad.')
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      values,
    }: {
      id: string
      values: OpportunityFormValues
    }) => updateOpportunity(id, values),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['opportunities'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ])
      setIsFormOpen(false)
      setEditingOpportunity(null)
      setViewingOpportunity(null)
      toast.success('Oportunidad actualizada correctamente.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'No fue posible actualizar la oportunidad.')
    },
  })

  const stageMutation = useMutation({
    mutationFn: async ({
      id,
      stage,
      reason,
    }: {
      id: string
      stage: OpportunityStage
      reason?: string
    }) => updateOpportunityStage(id, stage, reason),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['opportunities'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ])
      setOpportunityToLose(null)
      setLostReason('')
      toast.success('Etapa de la oportunidad actualizada.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'No fue posible actualizar la etapa.')
    },
  })

  function handleCreateClick() {
    setEditingOpportunity(null)
    setViewingOpportunity(null)
    setIsFormOpen(true)
  }

  function handleEditClick(opportunity: Opportunity) {
    setViewingOpportunity(null)
    setEditingOpportunity(opportunity)
    setIsFormOpen(true)
  }

  function handleCancelForm() {
    setIsFormOpen(false)
    setEditingOpportunity(null)
  }

  function handleSaveOpportunity(values: OpportunityFormValues) {
    if (editingOpportunity) {
      updateMutation.mutate({
        id: editingOpportunity.id,
        values,
      })
      return
    }

    createMutation.mutate(values)
  }

  function handleStageChange(
    opportunity: Opportunity,
    nextStage: OpportunityStage,
  ) {
    if (opportunity.stage === nextStage) return

    if (!canTransitionOpportunity(opportunity.stage, nextStage)) {
      toast.error('La transición seleccionada no está permitida.')
      return
    }

    if (nextStage === OPPORTUNITY_STAGE.LOST) {
      setOpportunityToLose(opportunity)
      setLostReason('')
      return
    }

    stageMutation.mutate({
      id: opportunity.id,
      stage: nextStage,
    })
  }

  function handleConfirmLost() {
    if (!opportunityToLose) return

    if (!lostReason.trim()) {
      toast.error('Debes indicar el motivo por el que se perdió.')
      return
    }

    stageMutation.mutate({
      id: opportunityToLose.id,
      stage: OPPORTUNITY_STAGE.LOST,
      reason: lostReason,
    })
  }

  const initialValues: OpportunityFormValues | undefined =
    editingOpportunity
      ? {
          title: editingOpportunity.title,
          description: editingOpportunity.description ?? '',
          customerId: editingOpportunity.customerId,
          assignedToId: editingOpportunity.assignedToId,
          estimatedValue: editingOpportunity.estimatedValue,
          probability: editingOpportunity.probability,
          expectedCloseDate:
            editingOpportunity.expectedCloseDate.slice(0, 10),
        }
      : undefined

  const isSubmitting =
    createMutation.isPending || updateMutation.isPending

  const countByStage = (stage: OpportunityStage) =>
    allOpportunities.filter(
      (opportunity) => opportunity.stage === stage,
    ).length

  const wonOpportunities = countByStage(OPPORTUNITY_STAGE.WON)
  const lostOpportunities = countByStage(OPPORTUNITY_STAGE.LOST)
  const pipelineValue = getPipelineValue()

  const filteredOpportunities =
    selectedStage === 'all'
      ? opportunities
      : opportunities.filter(
          (opportunity) => opportunity.stage === selectedStage,
        )

  function getCustomerName(customerId: string) {
    const customer = formOptions?.customers.find(
      (item) => item.id === customerId,
    )

    if (!customer) return 'Cliente no disponible'

    return customer.companyName ||
      `${customer.firstName} ${customer.lastName}`
  }

  function getUserName(userId: string) {
    const user = formOptions?.users.find((item) => item.id === userId)

    return user
      ? `${user.firstName} ${user.lastName}`
      : 'Responsable no disponible'
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#929DA5] uppercase">
            Gestión comercial
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#29465B]">
            Gestión de oportunidades
          </h2>
          <p className="mt-2 text-sm text-[#777C78]">
            Administra tu embudo comercial y da seguimiento a cada negociación
            hasta su cierre.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreateClick}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#29465B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#3B5A70]"
        >
          <Plus size={16} />
          Nueva oportunidad
        </button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-xl border border-[#E5E2D9] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#777C78]">
              Total de oportunidades
            </span>
            <div className="flex size-9 items-center justify-center rounded-lg bg-[#EAEEF0] text-[#29465B]">
              <Target size={17} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#29465B]">
            {allOpportunities.length}
          </p>
          <p className="mt-1 text-xs text-[#929DA5]">
            Negociaciones registradas
          </p>
        </article>

        <article className="rounded-xl border border-[#E5E2D9] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#777C78]">
              Valor del embudo
            </span>
            <div className="flex size-9 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <TrendingUp size={17} />
            </div>
          </div>
          <p className="mt-3 text-xl font-semibold text-[#29465B]">
            {formatMoney(pipelineValue)}
          </p>
          <p className="mt-1 text-xs text-[#929DA5]">
            Oportunidades abiertas
          </p>
        </article>

        <article className="rounded-xl border border-[#E5E2D9] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#777C78]">
              Ganadas
            </span>
            <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <CheckCircle2 size={17} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#29465B]">
            {wonOpportunities}
          </p>
          <p className="mt-1 text-xs text-[#929DA5]">
            Negociaciones exitosas
          </p>
        </article>

        <article className="rounded-xl border border-[#E5E2D9] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#777C78]">
              Perdidas
            </span>
            <div className="flex size-9 items-center justify-center rounded-lg bg-[#EAEEF0] text-[#59636A]">
              <Handshake size={17} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#29465B]">
            {lostOpportunities}
          </p>
          <p className="mt-1 text-xs text-[#929DA5]">
            Negociaciones no concretadas
          </p>
        </article>
      </section>

      <section className="rounded-xl border border-[#E5E2D9] bg-white p-5">
        <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
          <div>
            <h3 className="text-sm font-semibold text-[#263331]">
              Embudo de oportunidades
            </h3>
            <p className="mt-1 text-xs text-[#929DA5]">
              Consulta y administra las negociaciones de tu cartera comercial.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative w-full sm:w-64">
              <Search
                size={16}
                className="absolute top-1/2 left-3 -translate-y-1/2 text-[#929DA5]"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar oportunidad..."
                aria-label="Buscar oportunidades"
                className="h-10 w-full rounded-lg border border-[#E5E2D9] bg-[#F7F5EF] pr-3 pl-9 text-sm text-[#354441] outline-none transition focus:border-[#29465B] focus:ring-2 focus:ring-[#29465B]/10"
              />
            </div>

            <select
              value={selectedStage}
              onChange={(event) => setSelectedStage(event.target.value)}
              aria-label="Filtrar por etapa"
              className="h-10 rounded-lg border border-[#E5E2D9] bg-[#F7F5EF] px-3 text-sm text-[#354441] outline-none transition focus:border-[#29465B] focus:ring-2 focus:ring-[#29465B]/10"
            >
              <option value="all">Todas las etapas</option>
              {stages.map((stage) => (
                <option key={stage} value={stage}>
                  {stageLabels[stage]}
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
              : `${filteredOpportunities.length} oportunidades`}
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
              No fue posible cargar las oportunidades.
            </p>
            <p className="mt-1 text-xs text-[#929DA5]">
              Comprueba la persistencia local e intenta nuevamente.
            </p>
          </div>
        ) : filteredOpportunities.length === 0 ? (
          <div className="py-14 text-center">
            <Target
              size={30}
              className="mx-auto text-[#B0B8BD]"
              strokeWidth={1.5}
            />
            <p className="mt-3 text-sm font-medium text-[#59636A]">
              {search || selectedStage !== 'all'
                ? 'No se encontraron oportunidades'
                : 'Todavía no hay oportunidades registradas'}
            </p>
            <p className="mt-1 text-xs text-[#929DA5]">
              {search || selectedStage !== 'all'
                ? 'Prueba con otro término de búsqueda o selecciona otra etapa.'
                : 'Las nuevas negociaciones aparecerán en este embudo.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left">
              <thead>
                <tr className="text-[11px] font-semibold tracking-wide text-[#777C78] uppercase">
                  <th className="px-3 py-4">Oportunidad</th>
                  <th className="px-3 py-4">Cliente</th>
                  <th className="px-3 py-4">Responsable</th>
                  <th className="px-3 py-4">Valor estimado</th>
                  <th className="px-3 py-4">Probabilidad</th>
                  <th className="px-3 py-4">Etapa</th>
                  <th className="px-3 py-4 text-right">Acciones</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5E2D9]">
                {filteredOpportunities.map((opportunity) => {
                  const isClosed =
                    opportunity.stage === OPPORTUNITY_STAGE.WON ||
                    opportunity.stage === OPPORTUNITY_STAGE.LOST

                  const availableStages = stages.filter(
                    (stage) =>
                      stage === opportunity.stage ||
                      canTransitionOpportunity(opportunity.stage, stage),
                  )

                  return (
                    <tr
                      key={opportunity.id}
                      className="transition-colors hover:bg-[#FAF9F6]"
                    >
                      <td className="px-3 py-4">
                        <div>
                          <p className="text-sm font-medium text-[#354441]">
                            {opportunity.title}
                          </p>
                          <p className="mt-1 text-xs text-[#929DA5]">
                            Cierre:{' '}
                            {new Date(
                              `${opportunity.expectedCloseDate.slice(0, 10)}T12:00:00`,
                            ).toLocaleDateString('es-GT')}
                          </p>
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <span className="text-xs text-[#59636A]">
                          {getCustomerName(opportunity.customerId)}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <span className="text-xs text-[#59636A]">
                          {getUserName(opportunity.assignedToId)}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <span className="text-xs font-medium text-[#354441]">
                          {formatMoney(opportunity.estimatedValue)}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[#EAEEF0]">
                            <div
                              className="h-full rounded-full bg-[#3B5A70]"
                              style={{
                                width: `${opportunity.probability}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs font-medium text-[#59636A]">
                            {opportunity.probability}%
                          </span>
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <select
                          value={opportunity.stage}
                          disabled={isClosed || stageMutation.isPending}
                          onChange={(event) =>
                            handleStageChange(
                              opportunity,
                              event.target.value as OpportunityStage,
                            )
                          }
                          aria-label={`Etapa de ${opportunity.title}`}
                          className={`rounded-full border-0 px-2.5 py-1.5 text-xs font-medium outline-none focus:ring-2 focus:ring-[#29465B]/15 disabled:cursor-not-allowed disabled:opacity-80 ${stageStyles[opportunity.stage]}`}
                        >
                          {availableStages.map((stage) => (
                            <option key={stage} value={stage}>
                              {stageLabels[stage]}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingOpportunity(opportunity)}
                            aria-label={`Ver ${opportunity.title}`}
                            title="Ver detalles"
                            className="inline-flex size-9 items-center justify-center rounded-lg text-[#59636A] transition hover:bg-[#EAEEF0] hover:text-[#29465B]"
                          >
                            <Eye size={16} />
                          </button>

                          {!isClosed && (
                            <button
                              type="button"
                              onClick={() => handleEditClick(opportunity)}
                              aria-label={`Editar ${opportunity.title}`}
                              title="Editar oportunidad"
                              className="inline-flex size-9 items-center justify-center rounded-lg text-[#59636A] transition hover:bg-[#EAEEF0] hover:text-[#29465B]"
                            >
                              <Pencil size={16} />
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

      {viewingOpportunity && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#192D35]/45 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setViewingOpportunity(null)
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="opportunity-detail-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E5E2D9] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#929DA5] uppercase">
                  Información de la oportunidad
                </p>
                <h3
                  id="opportunity-detail-title"
                  className="mt-2 text-xl font-semibold text-[#29465B]"
                >
                  {viewingOpportunity.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setViewingOpportunity(null)}
                aria-label="Cerrar detalles"
                className="rounded-lg p-2 text-[#929DA5] transition hover:bg-[#F0EEE7] hover:text-[#29465B]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5">
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${stageStyles[viewingOpportunity.stage]}`}
              >
                {stageLabels[viewingOpportunity.stage]}
              </span>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#929DA5]">Cliente</p>
                <p className="mt-1 text-sm text-[#354441]">
                  {getCustomerName(viewingOpportunity.customerId)}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#929DA5]">Responsable</p>
                <p className="mt-1 text-sm text-[#354441]">
                  {getUserName(viewingOpportunity.assignedToId)}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#929DA5]">Valor estimado</p>
                <p className="mt-1 text-sm font-semibold text-[#29465B]">
                  {formatMoney(viewingOpportunity.estimatedValue)}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#929DA5]">Probabilidad de cierre</p>
                <p className="mt-1 text-sm text-[#354441]">
                  {viewingOpportunity.probability}%
                </p>
              </div>

              <div>
                <p className="text-xs text-[#929DA5]">Fecha estimada de cierre</p>
                <p className="mt-1 flex items-center gap-2 text-sm text-[#354441]">
                  <CalendarDays size={14} className="text-[#929DA5]" />
                  {new Date(
                    `${viewingOpportunity.expectedCloseDate.slice(0, 10)}T12:00:00`,
                  ).toLocaleDateString('es-GT')}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#929DA5]">Fecha de registro</p>
                <p className="mt-1 text-sm text-[#354441]">
                  {new Date(viewingOpportunity.createdAt).toLocaleDateString(
                    'es-GT',
                  )}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#929DA5]">Última actualización</p>
                <p className="mt-1 text-sm text-[#354441]">
                  {new Date(viewingOpportunity.updatedAt).toLocaleDateString(
                    'es-GT',
                  )}
                </p>
              </div>
            </div>

            {viewingOpportunity.description && (
              <div className="mt-5 rounded-lg bg-[#F7F5EF] p-4">
                <p className="text-xs font-medium text-[#59636A]">
                  Descripción
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#354441]">
                  {viewingOpportunity.description}
                </p>
              </div>
            )}

            {viewingOpportunity.lostReason && (
              <div className="mt-5 rounded-lg border border-[#E5E2D9] bg-[#F7F5EF] p-4">
                <p className="text-xs font-medium text-[#59636A]">
                  Motivo de pérdida
                </p>
                <p className="mt-2 text-sm leading-6 text-[#354441]">
                  {viewingOpportunity.lostReason}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 border-t border-[#E5E2D9] pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setViewingOpportunity(null)}
                className="rounded-lg border border-[#E5E2D9] px-4 py-2.5 text-sm font-medium text-[#59636A] transition hover:bg-[#F7F5EF]"
              >
                Cerrar
              </button>

              {viewingOpportunity.stage !== OPPORTUNITY_STAGE.WON &&
                viewingOpportunity.stage !== OPPORTUNITY_STAGE.LOST && (
                  <button
                    type="button"
                    onClick={() => handleEditClick(viewingOpportunity)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#29465B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#3B5A70]"
                  >
                    <Pencil size={15} />
                    Editar oportunidad
                  </button>
                )}
            </div>
          </section>
        </div>
      )}

      {isFormOpen && (
        <OpportunityFormDialog
          key={editingOpportunity?.id ?? 'new-opportunity'}
          customers={formOptions?.customers ?? []}
          users={formOptions?.users ?? []}
          initialValues={initialValues}
          title={
            editingOpportunity
              ? 'Editar oportunidad'
              : 'Registrar nueva oportunidad'
          }
          submitLabel={
            editingOpportunity ? 'Guardar cambios' : 'Registrar oportunidad'
          }
          onSubmit={handleSaveOpportunity}
          onCancel={handleCancelForm}
          isSubmitting={isSubmitting}
        />
      )}

      {opportunityToLose && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#192D35]/45 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !stageMutation.isPending
            ) {
              setOpportunityToLose(null)
              setLostReason('')
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="opportunity-lost-title"
            className="w-full max-w-md rounded-2xl border border-[#E5E2D9] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div className="flex size-11 items-center justify-center rounded-xl bg-[#EAEEF0] text-[#59636A]">
                <Handshake size={20} />
              </div>

              <button
                type="button"
                onClick={() => {
                  setOpportunityToLose(null)
                  setLostReason('')
                }}
                disabled={stageMutation.isPending}
                aria-label="Cerrar formulario"
                className="rounded-lg p-2 text-[#929DA5] transition hover:bg-[#F0EEE7] hover:text-[#29465B]"
              >
                <X size={18} />
              </button>
            </div>

            <h3
              id="opportunity-lost-title"
              className="mt-5 text-lg font-semibold text-[#29465B]"
            >
              Registrar oportunidad perdida
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#59636A]">
              Indica por qué no se concretó la negociación de{' '}
              <strong>{opportunityToLose.title}</strong>. Este motivo quedará
              guardado en el historial de la oportunidad.
            </p>

            <div className="mt-5">
              <label
                htmlFor="lostReason"
                className="text-sm font-medium text-[#354441]"
              >
                Motivo de pérdida *
              </label>
              <textarea
                id="lostReason"
                rows={4}
                value={lostReason}
                onChange={(event) => setLostReason(event.target.value)}
                placeholder="Describe el motivo por el que se perdió..."
                disabled={stageMutation.isPending}
                className="mt-1.5 w-full resize-none rounded-lg border border-[#D9DEDF] bg-white px-3.5 py-2.5 text-sm text-[#263331] outline-none transition placeholder:text-[#929DA5] focus:border-[#3B5A70] focus:ring-2 focus:ring-[#3B5A70]/10 disabled:bg-[#F1F2F1]"
              />
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setOpportunityToLose(null)
                  setLostReason('')
                }}
                disabled={stageMutation.isPending}
                className="rounded-lg border border-[#E5E2D9] px-4 py-2.5 text-sm font-medium text-[#59636A] transition hover:bg-[#F7F5EF] disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleConfirmLost}
                disabled={stageMutation.isPending || !lostReason.trim()}
                className="rounded-lg bg-[#29465B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#3B5A70] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {stageMutation.isPending
                  ? 'Guardando...'
                  : 'Confirmar pérdida'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
