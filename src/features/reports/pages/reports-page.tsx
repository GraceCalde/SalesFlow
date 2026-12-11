import { useQuery } from '@tanstack/react-query'
import {
  AlertTriangle,
  BriefcaseBusiness,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  HandCoins,
  Target,
  Users,
} from 'lucide-react'
import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatMoney } from '@/domain/value-objects/money'
import {
  getReportsSummary,
  type ReportsSummary,
} from '@/features/reports/services/report.service'

const CHART_COLORS = [
  '#7DD3FC',
  '#A5B4FC',
  '#F9A8D4',
  '#FCD34D',
  '#86EFAC',
  '#C4B5FD',
]

const PIPELINE_COLORS = [
  '#7DD3FC',
  '#60A5FA',
  '#A5B4FC',
  '#C4B5FD',
  '#86EFAC',
  '#F9A8D4',
]

interface MetricCardProps {
  title: string
  value: string
  description: string
  icon: LucideIcon
}

function MetricCard({
  title,
  value,
  description,
  icon: Icon,
}: MetricCardProps) {
  return (
    <article className="rounded-xl border border-[#203F5F] bg-[#203F5F] p-5 transition-all hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="flex size-10 items-center justify-center rounded-lg bg-[#C5C9CC] text-[#203F5F]">
          <Icon size={19} strokeWidth={1.8} />
        </div>
      </div>

      <div className="mt-5">
        <p className="text-sm text-[#D5DDE2]">{title}</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight text-white tabular-nums">
          {value}
        </p>
        <p className="mt-1 text-xs text-[#C5C9CC]">{description}</p>
      </div>
    </article>
  )
}

interface ChartCardProps {
  title: string
  description: string
  children: ReactNode
  className?: string
}

function ChartCard({
  title,
  description,
  children,
  className = '',
}: ChartCardProps) {
  return (
    <section
      className={`min-w-0 rounded-xl border border-[#203F5F] bg-[#203F5F] p-5 ${className}`}
    >
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <p className="mt-1 text-xs text-[#C5C9CC]">{description}</p>
      </div>
      {children}
    </section>
  )
}

function EmptyChart() {
  return (
    <div className="flex h-[260px] items-center justify-center text-center">
      <p className="max-w-56 text-sm text-[#C5C9CC]">
        No hay datos suficientes para mostrar esta gráfica.
      </p>
    </div>
  )
}

function formatCompactMoney(value: number) {
  return new Intl.NumberFormat('es-GT', {
    style: 'currency',
    currency: 'GTQ',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value / 100)
}

function formatNumber(value: number) {
  return value.toLocaleString('es-GT')
}

function ReportsCharts({ data }: { data: ReportsSummary }) {
  const hasRevenue = data.charts.monthlyRevenue.some(
    (month) => month.revenue > 0,
  )

  const hasOpportunityStages = data.charts.opportunityStages.some(
    (stage) => stage.value > 0,
  )

  const hasLeadStatuses = data.charts.leadStatuses.some(
    (status) => status.value > 0,
  )

  const hasActivityStatuses = data.charts.activityStatuses.some(
    (status) => status.value > 0,
  )

  const hasQuoteStatuses = data.charts.quoteStatuses.some(
    (status) => status.value > 0,
  )

  const revenueTotal = data.charts.monthlyRevenue.reduce(
    (total, month) => total + month.revenue,
    0,
  )

  const bestRevenueMonth = data.charts.monthlyRevenue.reduce(
    (best, month) => (month.revenue > best.revenue ? month : best),
    data.charts.monthlyRevenue[0],
  )

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <ChartCard
        title="Evolución de ingresos"
        description="Importe mensual de cotizaciones aceptadas durante los últimos seis meses"
        className="xl:col-span-2"
      >
        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-medium text-[#C5C9CC]">
              Ingresos del período
            </p>
            <p className="mt-2 text-xl font-semibold text-white tabular-nums">
              {formatMoney(revenueTotal)}
            </p>
            <p className="mt-1 text-xs text-[#C5C9CC]">
              Total de cotizaciones aceptadas en los seis meses
            </p>
          </div>

          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-medium text-[#C5C9CC]">
              Mes con mayores ingresos
            </p>
            <p className="mt-2 text-xl font-semibold text-[#7DD3FC] tabular-nums">
              {formatMoney(bestRevenueMonth?.revenue ?? 0)}
            </p>
            <p className="mt-1 text-xs text-[#C5C9CC]">
              {bestRevenueMonth?.month ?? 'Sin información'}
            </p>
          </div>
        </div>

        {hasRevenue ? (
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart
              data={data.charts.monthlyRevenue}
              margin={{ top: 16, right: 18, left: 8, bottom: 4 }}
            >
              <defs>
                <linearGradient
                  id="revenueGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#7DD3FC" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#7DD3FC" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="#60798A"
                strokeDasharray="4 5"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                tick={{ fill: '#D5DDE2', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickMargin={12}
              />

              <YAxis
                tickFormatter={(value) =>
                  formatCompactMoney(Number(value))
                }
                tick={{ fill: '#D5DDE2', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={82}
              />

              <Tooltip
                formatter={(value) => [
                  formatMoney(Number(value ?? 0)),
                  'Cotizaciones aceptadas',
                ]}
                labelFormatter={(label) => `Mes: ${label}`}
                contentStyle={{
                  backgroundColor: '#F7F5EF',
                  border: '1px solid #C5C9CC',
                  borderRadius: 10,
                  color: '#263331',
                  fontSize: 12,
                }}
              />

              <Area
                type="monotone"
                dataKey="revenue"
                name="Ingresos"
                stroke="#7DD3FC"
                strokeWidth={3}
                fill="url(#revenueGradient)"
                dot={{
                  r: 5,
                  fill: '#7DD3FC',
                  stroke: '#29465B',
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 7,
                  fill: '#FFFFFF',
                  stroke: '#7DD3FC',
                  strokeWidth: 3,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChart />
        )}

        <p className="mt-3 text-xs leading-relaxed text-[#C5C9CC]">
          Interpretación: cada punto representa el importe de las cotizaciones
          aceptadas en ese mes. Los meses sin cotizaciones aparecen con valor
          cero. Esta métrica no representa pagos recibidos.
        </p>
      </ChartCard>

      <ChartCard
        title="Pipeline por etapa"
        description="Cantidad y valor estimado de las oportunidades en cada fase comercial"
        className="xl:col-span-2"
      >
        {hasOpportunityStages ? (
          <>
            <div className="mb-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                <p className="text-xs font-medium text-[#C5C9CC]">
                  Oportunidades abiertas
                </p>
                <p className="mt-2 text-xl font-semibold text-white tabular-nums">
                  {formatNumber(data.metrics.openOpportunities)}
                </p>
                <p className="mt-1 text-xs text-[#C5C9CC]">
                  En prospección, calificación, propuesta o negociación
                </p>
              </div>

              <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                <p className="text-xs font-medium text-[#C5C9CC]">
                  Valor del pipeline abierto
                </p>
                <p className="mt-2 text-xl font-semibold text-[#7DD3FC] tabular-nums">
                  {formatMoney(data.metrics.pipelineValue)}
                </p>
                <p className="mt-1 text-xs text-[#C5C9CC]">
                  Valor estimado sin ponderar por probabilidad
                </p>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={350}>
              <BarChart
                data={data.charts.opportunityStages}
                layout="vertical"
                margin={{ top: 8, right: 55, left: 12, bottom: 8 }}
              >
                <CartesianGrid
                  stroke="#60798A"
                  strokeDasharray="4 5"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  tickFormatter={(value) =>
                    formatCompactMoney(Number(value))
                  }
                  tick={{ fill: '#D5DDE2', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={105}
                  tick={{ fill: '#D5DDE2', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  formatter={(value, name, item) => {
                    if (name === 'Valor estimado') {
                      return [
                        formatMoney(Number(value ?? 0)),
                        'Valor estimado',
                      ]
                    }

                    return [
                      formatNumber(Number(item.payload.value)),
                      'Oportunidades',
                    ]
                  }}
                  labelFormatter={(label) => `Etapa: ${label}`}
                  contentStyle={{
                    backgroundColor: '#F7F5EF',
                    border: '1px solid #C5C9CC',
                    borderRadius: 10,
                    color: '#263331',
                    fontSize: 12,
                  }}
                />

                <Bar
                  dataKey="amount"
                  name="Valor estimado"
                  radius={[0, 6, 6, 0]}
                  maxBarSize={34}
                >
                  {data.charts.opportunityStages.map((stage, index) => (
                    <Cell
                      key={stage.name}
                      fill={PIPELINE_COLORS[index % PIPELINE_COLORS.length]}
                    />
                  ))}

                  <LabelList
                    dataKey="value"
                    position="right"
                    fill="#FFFFFF"
                    fontSize={11}
                    formatter={(value) => `${value} op.`}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {data.charts.opportunityStages.map((stage, index) => (
                <div key={stage.name} className="flex items-center gap-2">
                  <span
                    className="size-2.5 rounded-full"
                    style={{
                      backgroundColor:
                        PIPELINE_COLORS[index % PIPELINE_COLORS.length],
                    }}
                  />
                  <span className="text-xs text-[#D5DDE2]">
                    {stage.name}: {formatNumber(stage.value)}
                  </span>
                </div>
              ))}
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#C5C9CC]">
              Interpretación: la longitud de cada barra representa el valor
              estimado de las oportunidades de esa etapa. La etiqueta al final
              indica cuántas oportunidades contiene. Las etapas ganadas y
              perdidas se muestran como resultados históricos y no forman
              parte del pipeline abierto.
            </p>
          </>
        ) : (
          <EmptyChart />
        )}
      </ChartCard>

      <ChartCard
        title="Estado de prospectos"
        description="Clasificación actual de los contactos potenciales"
      >
        {hasLeadStatuses ? (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={data.charts.leadStatuses}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                innerRadius={58}
                outerRadius={92}
                paddingAngle={3}
              >
                {data.charts.leadStatuses.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  border: '1px solid #E5E2D9',
                  borderRadius: 10,
                  fontSize: 12,
                }}
              />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 11, color: '#D5DDE2' }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChart />
        )}
      </ChartCard>

      <ChartCard
        title="Estado de actividades"
        description="Seguimiento de tareas, llamadas, reuniones y correos"
      >
        {hasActivityStatuses ? (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={data.charts.activityStatuses}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                innerRadius={58}
                outerRadius={92}
                paddingAngle={3}
              >
                {data.charts.activityStatuses.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  border: '1px solid #E5E2D9',
                  borderRadius: 10,
                  fontSize: 12,
                }}
              />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 11, color: '#D5DDE2' }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChart />
        )}
      </ChartCard>

      <ChartCard
        title="Estado de cotizaciones"
        description="Distribución de propuestas comerciales por estado"
      >
        {hasQuoteStatuses ? (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={data.charts.quoteStatuses}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                innerRadius={58}
                outerRadius={92}
                paddingAngle={3}
              >
                {data.charts.quoteStatuses.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  border: '1px solid #E5E2D9',
                  borderRadius: 10,
                  fontSize: 12,
                }}
              />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 11, color: '#D5DDE2' }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChart />
        )}
      </ChartCard>
    </div>
  )
}

export function ReportsPage() {
  const { data, isPending, isError } = useQuery({
    queryKey: ['reports', 'summary'],
    queryFn: getReportsSummary,
  })

  if (isPending) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-[#E5E8E9]" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-xl border border-[#E5E2D9] bg-white"
            />
          ))}
        </div>
        <div className="grid gap-5 xl:grid-cols-2">
          <div className="h-80 rounded-xl border border-[#E5E2D9] bg-white xl:col-span-2" />
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-80 rounded-xl border border-[#E5E2D9] bg-white"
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
          No fue posible cargar los reportes
        </h2>
        <p className="mt-2 text-sm text-[#59636A]">
          Ocurrió un problema al consultar los datos comerciales.
        </p>
      </div>
    )
  }

  const { metrics } = data

  const metricCards: MetricCardProps[] = [
    {
      title: 'Clientes activos',
      value: `${formatNumber(metrics.activeCustomers)} / ${formatNumber(metrics.totalCustomers)}`,
      description: 'Clientes dentro de la cartera',
      icon: Users,
    },
    {
      title: 'Prospectos registrados',
      value: formatNumber(metrics.totalLeads),
      description: `${metrics.leadConversionRate}% de conversión`,
      icon: Target,
    },
    {
      title: 'Oportunidades abiertas',
      value: formatNumber(metrics.openOpportunities),
      description: `${formatNumber(metrics.wonOpportunities)} oportunidades ganadas`,
      icon: BriefcaseBusiness,
    },
    {
      title: 'Valor del pipeline',
      value: formatMoney(metrics.pipelineValue),
      description: `Ponderado: ${formatMoney(metrics.weightedPipelineValue)}`,
      icon: HandCoins,
    },
    {
      title: 'Ingresos aceptados',
      value: formatMoney(metrics.acceptedRevenue),
      description: `${formatNumber(metrics.acceptedQuotes)} cotizaciones aceptadas`,
      icon: ClipboardList,
    },
    {
      title: 'Actividades pendientes',
      value: formatNumber(metrics.pendingActivities),
      description: `${formatNumber(metrics.overdueActivities)} actividades vencidas`,
      icon: CalendarClock,
    },
  ]

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#59636A] uppercase">
            Análisis comercial
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#263331]">
            Reportes e indicadores.
          </h2>
          <p className="mt-2 text-sm text-[#59636A]">
            Una visión consolidada del rendimiento y la actividad comercial.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#59636A]">
          <span className="size-2 rounded-full bg-emerald-500" />
          Información local actualizada
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-[#263331]">
            Indicadores principales
          </h3>
          <p className="mt-1 text-xs text-[#59636A]">
            Resumen de los resultados comerciales registrados
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {metricCards.map((metric) => (
            <MetricCard key={metric.title} {...metric} />
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#203F5F] p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#C5C9CC] text-[#203F5F]">
            <CheckCircle2 size={19} />
          </div>
          <div>
            <p className="text-xs text-[#D5DDE2]">Actividades completadas</p>
            <p className="mt-1 text-lg font-semibold text-white">
              {formatNumber(metrics.completedActivities)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#203F5F] p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#C5C9CC] text-[#203F5F]">
            <BriefcaseBusiness size={19} />
          </div>
          <div>
            <p className="text-xs text-[#D5DDE2]">Oportunidades ganadas</p>
            <p className="mt-1 text-lg font-semibold text-white">
              {formatNumber(metrics.wonOpportunities)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#203F5F] p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#C5C9CC] text-[#203F5F]">
            <AlertTriangle size={19} />
          </div>
          <div>
            <p className="text-xs text-[#D5DDE2]">Actividades vencidas</p>
            <p className="mt-1 text-lg font-semibold text-[#B94C4C]">
              {formatNumber(metrics.overdueActivities)}
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-[#263331]">
            Análisis y distribución
          </h3>
          <p className="mt-1 text-xs text-[#59636A]">
            Comportamiento de ingresos, oportunidades y gestión comercial
          </p>
        </div>

        <ReportsCharts data={data} />
      </section>
    </div>
  )
}
