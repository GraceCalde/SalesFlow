import { RouterProvider } from 'react-router-dom'
import { appRouter } from '@/app/router/app-router'

export function AppRouterProvider() {
  return <RouterProvider router={appRouter} />
}
