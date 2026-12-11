import { ACTIVITY_STATUS } from '@/domain/enums/activity-status'
import { LEAD_STATUS } from '@/domain/enums/lead-status'
import { OPPORTUNITY_STAGE } from '@/domain/enums/opportunity-stage'
import { QUOTE_STATUS } from '@/domain/enums/quote-status'
import { initializeDatabase } from '@/infrastructure/persistence/storage/database.service'

const MONTHS_TO_DISPLAY = 6

export function getReportsSummary() {
  const database = initializeDatabase()
  const { data } = database
  const currentDate = new Date()

  const activeCustomers = data.customers.filter(
    (customer) => customer.status === 'active',
  )

  const convertedLeads = data.leads.filter(
    (lead) => lead.status === LEAD_STATUS.CONVERTED,
  )

  const openOpportunities = data.opportunities.filter(
    (opportunity) =>
      opportunity.stage !== OPPORTUNITY_STAGE.WON &&
      opportunity.stage !== OPPORTUNITY_STAGE.LOST,
  )

  const acceptedQuotes = data.quotes.filter(
    (quote) => quote.status === QUOTE_STATUS.ACCEPTED,
  )

  const pendingActivities = data.activities.filter(
    (activity) =>
      activity.status === ACTIVITY_STATUS.PENDING ||
      activity.status === ACTIVITY_STATUS.IN_PROGRESS,
  )

  const overdueActivities = pendingActivities.filter(
    (activity) => new Date(activity.dueDate).getTime() < currentDate.getTime(),
  )

  const pipelineValue = openOpportunities.reduce(
    (total, opportunity) => total + opportunity.estimatedValue,
    0,
  )

  const weightedPipelineValue = openOpportunities.reduce(
    (total, opportunity) =>
      total +
      Math.round(
        (opportunity.estimatedValue * opportunity.probability) / 100,
      ),
    0,
  )

  const acceptedRevenue = acceptedQuotes.reduce(
    (total, quote) => total + quote.total,
    0,
  )

  const leadConversionRate =
    data.leads.length > 0
      ? Math.round((convertedLeads.length / data.leads.length) * 100)
      : 0

  const opportunityStages = [
    { key: OPPORTUNITY_STAGE.PROSPECTING, label: 'Prospección' },
    { key: OPPORTUNITY_STAGE.QUALIFICATION, label: 'Calificación' },
    { key: OPPORTUNITY_STAGE.PROPOSAL, label: 'Propuesta' },
    { key: OPPORTUNITY_STAGE.NEGOTIATION, label: 'Negociación' },
    { key: OPPORTUNITY_STAGE.WON, label: 'Ganadas' },
    { key: OPPORTUNITY_STAGE.LOST, label: 'Perdidas' },
  ].map((stage) => {
    const stageOpportunities = data.opportunities.filter(
      (opportunity) => opportunity.stage === stage.key,
    )

    return {
      name: stage.label,
      value: stageOpportunities.length,
      amount: stageOpportunities.reduce(
        (total, opportunity) => total + opportunity.estimatedValue,
        0,
      ),
    }
  })

  const leadStatuses = [
    { key: LEAD_STATUS.NEW, label: 'Nuevos' },
    { key: LEAD_STATUS.CONTACTED, label: 'Contactados' },
    { key: LEAD_STATUS.QUALIFIED, label: 'Calificados' },
    { key: LEAD_STATUS.UNQUALIFIED, label: 'No calificados' },
    { key: LEAD_STATUS.CONVERTED, label: 'Convertidos' },
  ].map((status) => ({
    name: status.label,
    value: data.leads.filter((lead) => lead.status === status.key).length,
  }))

  const activityStatuses = [
    { key: ACTIVITY_STATUS.PENDING, label: 'Pendientes' },
    { key: ACTIVITY_STATUS.IN_PROGRESS, label: 'En progreso' },
    { key: ACTIVITY_STATUS.COMPLETED, label: 'Completadas' },
    { key: ACTIVITY_STATUS.CANCELLED, label: 'Canceladas' },
  ].map((status) => ({
    name: status.label,
    value: data.activities.filter(
      (activity) => activity.status === status.key,
    ).length,
  }))

  const quoteStatuses = [
    { key: QUOTE_STATUS.DRAFT, label: 'Borrador' },
    { key: QUOTE_STATUS.SENT, label: 'Enviadas' },
    { key: QUOTE_STATUS.ACCEPTED, label: 'Aceptadas' },
    { key: QUOTE_STATUS.REJECTED, label: 'Rechazadas' },
    { key: QUOTE_STATUS.EXPIRED, label: 'Vencidas' },
  ].map((status) => ({
    name: status.label,
    value: data.quotes.filter((quote) => quote.status === status.key).length,
  }))

  const monthlyRevenue = Array.from(
    { length: MONTHS_TO_DISPLAY },
    (_, index) => {
      const monthDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - (MONTHS_TO_DISPLAY - 1 - index),
        1,
      )

      const year = monthDate.getFullYear()
      const month = monthDate.getMonth()

      const monthRevenue = acceptedQuotes
        .filter((quote) => {
          const quoteDate = new Date(quote.createdAt)

          return (
            quoteDate.getFullYear() === year &&
            quoteDate.getMonth() === month
          )
        })
        .reduce((total, quote) => total + quote.total, 0)

      return {
        month: new Intl.DateTimeFormat('es-GT', {
          month: 'short',
        }).format(monthDate),
        revenue: monthRevenue,
      }
    },
  )

  return {
    metrics: {
      totalCustomers: data.customers.length,
      activeCustomers: activeCustomers.length,
      totalLeads: data.leads.length,
      convertedLeads: convertedLeads.length,
      leadConversionRate,
      totalOpportunities: data.opportunities.length,
      openOpportunities: openOpportunities.length,
      wonOpportunities: data.opportunities.filter(
        (opportunity) => opportunity.stage === OPPORTUNITY_STAGE.WON,
      ).length,
      pipelineValue,
      weightedPipelineValue,
      totalActivities: data.activities.length,
      pendingActivities: pendingActivities.length,
      overdueActivities: overdueActivities.length,
      completedActivities: data.activities.filter(
        (activity) => activity.status === ACTIVITY_STATUS.COMPLETED,
      ).length,
      totalQuotes: data.quotes.length,
      acceptedQuotes: acceptedQuotes.length,
      acceptedRevenue,
    },
    charts: {
      opportunityStages,
      leadStatuses,
      activityStatuses,
      quoteStatuses,
      monthlyRevenue,
    },
  }
}

export type ReportsSummary = ReturnType<typeof getReportsSummary>
