import { initializeDatabase } from '@/infrastructure/persistence/storage/database.service'

export function getDashboardSummary() {
  const database = initializeDatabase()
  const { data } = database

  const recentLeads = [...data.leads]
    .sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime(),
    )
    .slice(0, 5)

  return {
    metrics: {
      totalCustomers: data.customers.length,
      totalLeads: data.leads.length,
      totalOpportunities: data.opportunities.length,
      totalActivities: data.activities.length,
      totalProducts: data.products.length,
      totalQuotes: data.quotes.length,
    },
    recentLeads,
  }
}

export type DashboardSummary = ReturnType<typeof getDashboardSummary>
