import { initializeDatabase, saveDatabase } from '@/infrastructure/persistence/storage/database.service'

import { USERS_SEED } from './users.seed'
import { CUSTOMERS_SEED } from './customers.seed'
import { LEADS_SEED } from './leads.seed'
import { OPPORTUNITIES_SEED } from './opportunities.seed'
import { ACTIVITIES_SEED } from './activities.seed'
import { PRODUCTS_SEED } from './products.seed'
import { QUOTES_SEED } from './quotes.seed'
import { QUOTE_ITEMS_SEED } from './quote-items.seed'

export function seedDatabase(): boolean {
  const database = initializeDatabase()

  const hasExistingData = Object.values(database.data).some(
    (collection) => collection.length > 0,
  )

  if (hasExistingData) {
    return false
  }

  database.data.users = USERS_SEED
  database.data.customers = CUSTOMERS_SEED
  database.data.leads = LEADS_SEED
  database.data.opportunities = OPPORTUNITIES_SEED
  database.data.activities = ACTIVITIES_SEED
  database.data.products = PRODUCTS_SEED
  database.data.quotes = QUOTES_SEED
  database.data.quoteItems = QUOTE_ITEMS_SEED

  saveDatabase(database)

  return true
}
