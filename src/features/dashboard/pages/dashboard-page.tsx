import { useQuery } from '@tanstack/react-query'
import {
  Activity,
  ArrowUpRight,
  BriefcaseBusiness,
  ClipboardList,
  Package,
  Users,
  UserRoundSearch,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  getDashboardSummary,
  type DashboardSummary,
} from '@/features/dashboard/services/dashboard.service'

interface MetricConfig {
  label: string
  key: keyof DashboardSummary['metrics']
  icon: LucideIcon
  description: string
}

const metrics: MetricConfig[] = [
  {
    label: 'Clientes',
    key: 'totalCustomers',
    icon: Users,
    description: 'Registros en tu cartera',
  },
  {
    label: 'Prospectos',
    key: 'totalLeads',
    icon: UserRoundSearch,
    description: 'Contactos potenciales',
  },
  {
    label: 'Oportunidades',
    key: 'totalOpportunities',
    icon: BriefcaseBusiness,
    description: 'Negocios registrados',
  },
  {
    label: 'Actividades',
    key: 'totalActivities',
    icon: Activity,
    description: 'Actividades registradas',
  },
  {
    label: 'Productos',
    key: 'totalProducts',
    icon: Package,
    description: 'Elementos del catálogo',
  },
  {
    label: 'Cotizaciones',
    key: 'totalQuotes',
    icon: ClipboardList,
    description: 'Propuestas comerciales',
  },
]

function formatDate(value: string | Date) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Fecha no disponible'
  }

  return new Intl.DateTimeFormat('es-GT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function formatStatus(status: string) {
  return status
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/^\w/, (letter) => letter.toUpperCase())
}

export function DashboardPage() {
  const { data, isPending, isError } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: getDashboardSummary,
  })

  if (isPending) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-[#E5E8E9]" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {metrics.map((metric) => (
            <div
              key={metric.key}
              className="h-32 animate-pulse rounded-xl border border-[#E5E2D9] bg-white"
            />
          ))}
        </div>
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
        <h2 className="font-semibold text-[#263331]">
          No fue posible cargar el resumen
        </h2>
        <p className="mt-2 text-sm text-[#777C78]">
          Ocurrió un problema al consultar los datos guardados.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#929DA5] uppercase">
            Panel general
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#29465B]">
            Tu negocio, en perspectiva.
          </h2>
          <p className="mt-2 text-sm text-[#777C78]">
            Consulta el estado actual de tu gestión comercial.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#777C78]">
          <span className="size-2 rounded-full bg-emerald-500" />
          Datos locales actualizados
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#263331]">
              Indicadores generales
            </h3>
            <p className="mt-1 text-xs text-[#929DA5]">
              Registros disponibles en SalesFlow
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {metrics.map((metric) => {
            const Icon = metric.icon
            const value = data.metrics[metric.key]

            return (
              <article
                key={metric.key}
                className="group rounded-xl border border-[#E5E2D9] bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#B7C1C8] hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-[#EAEEF0] text-[#29465B]">
                    <Icon size={19} strokeWidth={1.8} />
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="text-[#B0B8BD] transition-colors group-hover:text-[#29465B]"
                  />
                </div>

                <div className="mt-5">
                  <p className="text-sm text-[#777C78]">{metric.label}</p>
                  <p className="mt-1 text-3xl font-semibold tracking-tight text-[#29465B] tabular-nums">
                    {value.toLocaleString('es-GT')}
                  </p>
                  <p className="mt-1 text-xs text-[#929DA5]">
                    {metric.description}
                  </p>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-[#E5E2D9] bg-white">
        <div className="flex flex-col justify-between gap-2 border-b border-[#E5E2D9] px-5 py-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-semibold text-[#263331]">
              Prospectos recientes
            </h3>
            <p className="mt-1 text-xs text-[#929DA5]">
              Últimos contactos incorporados al sistema
            </p>
          </div>

          <span className="w-fit rounded-full bg-[#EAEEF0] px-3 py-1 text-xs font-medium text-[#29465B]">
            {data.recentLeads.length} registros
          </span>
        </div>

        {data.recentLeads.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <UserRoundSearch
              size={28}
              className="mx-auto text-[#B0B8BD]"
              strokeWidth={1.5}
            />
            <p className="mt-3 text-sm font-medium text-[#59636A]">
              Todavía no hay prospectos registrados
            </p>
            <p className="mt-1 text-xs text-[#929DA5]">
              Cuando agregues prospectos, aparecerán en esta sección.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead>
                <tr className="bg-[#F7F5EF] text-[11px] font-semibold tracking-wide text-[#777C78] uppercase">
                  <th className="px-5 py-3">Correo electrónico</th>
                  <th className="px-5 py-3">Estado</th>
                  <th className="px-5 py-3">Fecha de registro</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5E2D9]">
                {data.recentLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="transition-colors hover:bg-[#FAF9F6]"
                  >
                    <td className="px-5 py-4">
                      <span className="text-sm font-medium text-[#354441]">
                        {lead.email}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full bg-[#EAEEF0] px-2.5 py-1 text-xs font-medium text-[#465A68]">
                        {formatStatus(String(lead.status))}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-xs text-[#777C78]">
                      {formatDate(lead.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
