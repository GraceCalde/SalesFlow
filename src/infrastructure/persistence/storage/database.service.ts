import {
  DATABASE_STORAGE_KEY,
  DATABASE_VERSION,
} from './database.constants'
import { INITIAL_DATABASE } from './database.initial-state'
import { localStorageAdapter } from './local-storage.adapter'
import type { SalesFlowDatabase } from './database.types'

function isValidDatabase(value: unknown): value is SalesFlowDatabase {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const database = value as Record<string, unknown>

  if (
    typeof database.version !== 'number' ||
    typeof database.data !== 'object' ||
    database.data === null
  ) {
    return false
  }

  const data = database.data as Record<string, unknown>

  const collections = [
    'users',
    'customers',
    'leads',
    'opportunities',
    'activities',
    'products',
    'quotes',
    'quoteItems',
  ]

  return collections.every((collection) =>
    Array.isArray(data[collection]),
  )
}

export function initializeDatabase(): SalesFlowDatabase {
  const storedDatabase = localStorageAdapter.getItem(
    DATABASE_STORAGE_KEY,
  )

  if (storedDatabase === null) {
    localStorageAdapter.setItem(
      DATABASE_STORAGE_KEY,
      JSON.stringify(INITIAL_DATABASE),
    )

    return INITIAL_DATABASE
  }

  let parsedDatabase: unknown

  try {
    parsedDatabase = JSON.parse(storedDatabase)
  } catch {
    throw new Error(
      'La base de datos local contiene información JSON inválida.',
    )
  }

  if (!isValidDatabase(parsedDatabase)) {
    throw new Error(
      'La estructura de la base de datos local no es válida.',
    )
  }

  if (parsedDatabase.version > DATABASE_VERSION) {
    throw new Error(
      'La base de datos pertenece a una versión más reciente de SalesFlow.',
    )
  }

  if (parsedDatabase.version < DATABASE_VERSION) {
    throw new Error(
      'La base de datos necesita una migración antes de poder utilizarse.',
    )
  }

  return parsedDatabase
}

export function saveDatabase(database: SalesFlowDatabase): void {
  if (!isValidDatabase(database)) {
    throw new Error(
      'No se puede guardar una estructura de base de datos inválida.',
    )
  }

  if (database.version !== DATABASE_VERSION) {
    throw new Error(
      'La versión de la base de datos no coincide con la versión actual.',
    )
  }

  localStorageAdapter.setItem(
    DATABASE_STORAGE_KEY,
    JSON.stringify(database),
  )
}
