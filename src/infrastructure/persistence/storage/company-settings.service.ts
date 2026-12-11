import {
  DEFAULT_COMPANY_SETTINGS,
  type CompanySettings,
} from '@/domain/entities/company-settings'
import { localStorageAdapter } from './local-storage.adapter'

const COMPANY_SETTINGS_STORAGE_KEY = 'salesflow:company-settings'

function isValidCompanySettings(value: unknown): value is CompanySettings {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const settings = value as Record<string, unknown>

  return (
    typeof settings.name === 'string' &&
    typeof settings.email === 'string' &&
    typeof settings.phone === 'string' &&
    typeof settings.address === 'string' &&
    typeof settings.updatedAt === 'string'
  )
}

export function getCompanySettings(): CompanySettings {
  const storedSettings = localStorageAdapter.getItem(
    COMPANY_SETTINGS_STORAGE_KEY,
  )

  if (!storedSettings) {
    const defaultSettings = { ...DEFAULT_COMPANY_SETTINGS }

    localStorageAdapter.setItem(
      COMPANY_SETTINGS_STORAGE_KEY,
      JSON.stringify(defaultSettings),
    )

    return defaultSettings
  }

  try {
    const parsedSettings: unknown = JSON.parse(storedSettings)

    if (!isValidCompanySettings(parsedSettings)) {
      throw new Error('La configuración de la empresa tiene un formato inválido.')
    }

    return parsedSettings
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(
        'No fue posible interpretar la configuración guardada de la empresa.',
        { cause: error },
      )
    }

    throw error
  }
}

export function updateCompanySettings(
  input: Omit<CompanySettings, 'updatedAt'>,
): CompanySettings {
  const name = input.name.trim()
  const email = input.email.trim().toLowerCase()
  const phone = input.phone.trim()
  const address = input.address.trim()

  if (!name) {
    throw new Error('El nombre de la empresa es obligatorio.')
  }

  if (name.length > 100) {
    throw new Error('El nombre de la empresa no puede superar 100 caracteres.')
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('El correo electrónico no tiene un formato válido.')
  }

  if (phone.length > 30) {
    throw new Error('El teléfono no puede superar 30 caracteres.')
  }

  if (address.length > 200) {
    throw new Error('La dirección no puede superar 200 caracteres.')
  }

  const settings: CompanySettings = {
    name,
    email,
    phone,
    address,
    updatedAt: new Date().toISOString(),
  }

  localStorageAdapter.setItem(
    COMPANY_SETTINGS_STORAGE_KEY,
    JSON.stringify(settings),
  )

  return settings
}
