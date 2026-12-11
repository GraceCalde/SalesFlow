import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Building2,
  CheckCircle2,
  Coins,
  Database,
  Globe,
  LoaderCircle,
  Mail,
  MapPin,
  Percent,
  Phone,
  Save,
  ShieldCheck,
} from 'lucide-react'
import { toast } from 'sonner'
import type { CompanySettings } from '@/domain/entities/company-settings'
import {
  getCompanySettings,
  updateCompanySettings,
} from '@/infrastructure/persistence/storage/company-settings.service'
import { BUSINESS_CONFIG } from '@/config/business'

type CompanyFormValues = Omit<CompanySettings, 'updatedAt'>

function SettingsSection({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string
  description: string
  icon: typeof Building2
  children: ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#E2E6E7] bg-white shadow-sm">
      <div className="flex items-start gap-3 border-b border-[#E9ECEE] px-6 py-5">
        <span className="rounded-xl bg-[#E9EEF0] p-2.5 text-[#29465B]">
          <Icon size={20} />
        </span>
        <div>
          <h2 className="font-semibold text-[#29465B]">{title}</h2>
          <p className="mt-1 text-sm text-[#68747A]">{description}</p>
        </div>
      </div>
      <div className="p-6">{children}</div>
    </section>
  )
}

function PreferenceItem({
  icon: Icon,
  label,
  value,
  description,
}: {
  icon: typeof Coins
  label: string
  value: string
  description: string
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E9ECEE] p-4">
      <div className="flex min-w-0 items-center gap-3">
        <span className="rounded-lg bg-[#E9EEF0] p-2.5 text-[#29465B]">
          <Icon size={18} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#354441]">{label}</p>
          <p className="mt-0.5 text-xs text-[#929DA5]">{description}</p>
        </div>
      </div>
      <span className="shrink-0 rounded-lg bg-[#F1F3F3] px-3 py-2 text-sm font-semibold text-[#29465B]">
        {value}
      </span>
    </div>
  )
}

function CompanySettingsForm({
  initialSettings,
}: {
  initialSettings: CompanySettings
}) {
  const queryClient = useQueryClient()

  const [formValues, setFormValues] = useState<CompanyFormValues>(() => ({
    name: initialSettings.name,
    email: initialSettings.email,
    phone: initialSettings.phone,
    address: initialSettings.address,
  }))

  const updateMutation = useMutation({
    mutationFn: async (values: CompanyFormValues) =>
      updateCompanySettings(values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['company-settings'],
      })
      toast.success('Configuración de la empresa guardada correctamente.')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })

  const handleChange = (
    field: keyof CompanyFormValues,
    value: string,
  ) => {
    setFormValues((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    updateMutation.mutate(formValues)
  }

  return (
    <SettingsSection
      title="Información de la empresa"
      description="Estos datos identifican a tu organización dentro del sistema."
      icon={Building2}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="company-name"
            className="mb-2 block text-sm font-medium text-[#354441]"
          >
            Nombre comercial
          </label>
          <div className="relative">
            <Building2
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#929DA5]"
            />
            <input
              id="company-name"
              type="text"
              maxLength={100}
              required
              value={formValues.name}
              onChange={(event) =>
                handleChange('name', event.target.value)
              }
              placeholder="Nombre de la empresa"
              className="w-full rounded-lg border border-[#DCE1E3] bg-white py-2.5 pl-10 pr-3 text-sm text-[#354441] outline-none transition focus:border-[#29465B] focus:ring-2 focus:ring-[#29465B]/10"
            />
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="company-email"
              className="mb-2 block text-sm font-medium text-[#354441]"
            >
              Correo electrónico
            </label>
            <div className="relative">
              <Mail
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#929DA5]"
              />
              <input
                id="company-email"
                type="email"
                maxLength={150}
                value={formValues.email}
                onChange={(event) =>
                  handleChange('email', event.target.value)
                }
                placeholder="contacto@empresa.com"
                className="w-full rounded-lg border border-[#DCE1E3] bg-white py-2.5 pl-10 pr-3 text-sm text-[#354441] outline-none transition focus:border-[#29465B] focus:ring-2 focus:ring-[#29465B]/10"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="company-phone"
              className="mb-2 block text-sm font-medium text-[#354441]"
            >
              Teléfono
            </label>
            <div className="relative">
              <Phone
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#929DA5]"
              />
              <input
                id="company-phone"
                type="tel"
                maxLength={30}
                value={formValues.phone}
                onChange={(event) =>
                  handleChange('phone', event.target.value)
                }
                placeholder="+502 0000-0000"
                className="w-full rounded-lg border border-[#DCE1E3] bg-white py-2.5 pl-10 pr-3 text-sm text-[#354441] outline-none transition focus:border-[#29465B] focus:ring-2 focus:ring-[#29465B]/10"
              />
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="company-address"
            className="mb-2 block text-sm font-medium text-[#354441]"
          >
            Dirección
          </label>
          <div className="relative">
            <MapPin
              size={17}
              className="absolute left-3 top-3 text-[#929DA5]"
            />
            <textarea
              id="company-address"
              rows={3}
              maxLength={200}
              value={formValues.address}
              onChange={(event) =>
                handleChange('address', event.target.value)
              }
              placeholder="Dirección de la empresa"
              className="w-full resize-none rounded-lg border border-[#DCE1E3] bg-white py-2.5 pl-10 pr-3 text-sm text-[#354441] outline-none transition focus:border-[#29465B] focus:ring-2 focus:ring-[#29465B]/10"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E9ECEE] pt-5">
          <p className="text-xs text-[#929DA5]">
            Los cambios se guardan en este navegador.
          </p>
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-[#29465B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#203F5F] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {updateMutation.isPending ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {updateMutation.isPending ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </SettingsSection>
  )
}

export function SettingsPage() {
  const settingsQuery = useQuery({
    queryKey: ['company-settings'],
    queryFn: getCompanySettings,
  })

  if (settingsQuery.isPending) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <LoaderCircle className="animate-spin text-[#29465B]" size={28} />
      </div>
    )
  }

  if (settingsQuery.isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-800">
          No fue posible cargar la configuración
        </h2>
        <p className="mt-2 text-sm text-red-700">
          {settingsQuery.error.message}
        </p>
        <button
          type="button"
          onClick={() => settingsQuery.refetch()}
          className="mt-4 rounded-lg bg-[#29465B] px-4 py-2 text-sm font-medium text-white hover:bg-[#203F5F]"
        >
          Reintentar
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-7">
      <div>
        <div className="flex items-center gap-2 text-sm text-[#68747A]">
          <ShieldCheck size={16} />
          Administración del sistema
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#263331]">
          Configuración
        </h1>
        <p className="mt-1 text-sm text-[#68747A]">
          Administra la información general y las preferencias comerciales de
          SalesFlow.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <CompanySettingsForm
            key={settingsQuery.data.updatedAt}
            initialSettings={settingsQuery.data}
          />

          <SettingsSection
            title="Preferencias comerciales"
            description="Parámetros utilizados en los cálculos y documentos comerciales."
            icon={Coins}
          >
            <div className="space-y-3">
              <PreferenceItem
                icon={Coins}
                label="Moneda"
                value={BUSINESS_CONFIG.CURRENCY}
                description="Moneda utilizada para precios y cotizaciones."
              />
              <PreferenceItem
                icon={Percent}
                label={BUSINESS_CONFIG.TAX_NAME}
                value={`${BUSINESS_CONFIG.TAX_PERCENTAGE}%`}
                description="Impuesto aplicado a las cotizaciones."
              />
              <PreferenceItem
                icon={Globe}
                label="Zona horaria"
                value="Guatemala"
                description={BUSINESS_CONFIG.DEFAULT_TIMEZONE}
              />
            </div>
            <p className="mt-4 rounded-lg bg-[#F4F6F6] p-3 text-xs leading-relaxed text-[#68747A]">
              Estas preferencias son de solo lectura para conservar la
              consistencia de los cálculos y las cotizaciones registradas.
            </p>
          </SettingsSection>
        </div>

        <div className="space-y-6">
          <SettingsSection
            title="Almacenamiento local"
            description="Información sobre la persistencia de los datos."
            icon={Database}
          >
            <div className="flex items-start gap-3 rounded-xl border border-[#D8E7DE] bg-[#F0F6F2] p-4">
              <CheckCircle2
                size={20}
                className="mt-0.5 shrink-0 text-[#4B8061]"
              />
              <div>
                <p className="text-sm font-semibold text-[#35664D]">
                  Almacenamiento disponible
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#587565]">
                  SalesFlow utiliza el almacenamiento local del navegador para
                  conservar los registros de esta instalación.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[#929DA5]">
                  Base de datos
                </p>
                <p className="mt-1 text-sm font-semibold text-[#354441]">
                  LocalStorage
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[#929DA5]">
                  Clave principal
                </p>
                <code className="mt-1 block break-all rounded-lg bg-[#F1F3F3] p-2 text-xs text-[#29465B]">
                  salesflow:database
                </code>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[#929DA5]">
                  Configuración de empresa
                </p>
                <code className="mt-1 block break-all rounded-lg bg-[#F1F3F3] p-2 text-xs text-[#29465B]">
                  salesflow:company-settings
                </code>
              </div>
            </div>
          </SettingsSection>

          <div className="rounded-2xl border border-[#E2E6E7] bg-[#203F5F] p-6 text-white shadow-sm">
            <div className="flex items-center gap-3">
              <span className="rounded-xl bg-white/10 p-2.5 text-[#C5C9CC]">
                <ShieldCheck size={21} />
              </span>
              <h2 className="font-semibold">Información del sistema</h2>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/75">
              SalesFlow es una aplicación CRM que administra sus datos
              directamente en el navegador. La información permanece en el
              almacenamiento local de este dispositivo y navegador.
            </p>
            <div className="mt-5 flex items-center gap-2 border-t border-white/15 pt-4 text-xs text-white/60">
              <Database size={14} />
              <span>Persistencia local habilitada</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
