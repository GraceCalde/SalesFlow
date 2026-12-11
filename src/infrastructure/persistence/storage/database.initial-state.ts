import type { SalesFlowDatabase } from './database.types'
import { DATABASE_VERSION } from './database.constants'

export const INITIAL_DATABASE: SalesFlowDatabase = {
  version: DATABASE_VERSION,
  data: {
    users: [],
    customers: [],
    leads: [],
    opportunities: [],
    activities: [],
    products: [],
    quotes: [],
    quoteItems: [],
  },
}
