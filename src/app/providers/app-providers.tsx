import type { ReactNode } from 'react'
import { QueryProvider } from './query-provider'
import { ToasterProvider } from './toaster-provider'

interface AppProvidersProps {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryProvider>
      {children}
      <ToasterProvider />
    </QueryProvider>
  )
}
