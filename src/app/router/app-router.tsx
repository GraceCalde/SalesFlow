import { createBrowserRouter } from 'react-router-dom'
import { RootLayout } from '@/app/layouts/root-layout'
import { DashboardPage } from '@/features/dashboard/pages/dashboard-page'
import { CustomersPage } from '@/features/customers/pages/customers-page'
import { LeadsPage } from '@/features/leads/pages/leads-page'
import { OpportunitiesPage } from '@/features/opportunities/pages/opportunities-page'
import { ActivitiesPage } from '@/features/activities/pages/activities-page'
import { ProductsPage } from '@/features/products/pages/products-page'
import { QuotesPage } from '@/features/quotes/pages/quotes-page'
import { ReportsPage } from '@/features/reports/pages/reports-page'
import { SettingsPage } from '@/features/settings/pages/settings-page'
import { UsersPage } from '@/features/users/pages/users-page'

export const appRouter = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'clientes', element: <CustomersPage /> },
      { path: 'prospectos', element: <LeadsPage /> },
      { path: 'oportunidades', element: <OpportunitiesPage /> },
      { path: 'actividades', element: <ActivitiesPage /> },
      { path: 'productos', element: <ProductsPage /> },
      { path: 'cotizaciones', element: <QuotesPage /> },
      { path: 'reportes', element: <ReportsPage /> },
      { path: 'configuracion', element: <SettingsPage /> },
      { path: 'usuarios', element: <UsersPage /> },
    ],
  },
])
