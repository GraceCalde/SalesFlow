export interface CompanySettings {
  name: string
  email: string
  phone: string
  address: string
  updatedAt: string
}

export const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  name: 'SalesFlow',
  email: '',
  phone: '',
  address: '',
  updatedAt: new Date().toISOString(),
}
