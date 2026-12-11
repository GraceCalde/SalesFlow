import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Edit,
  Eye,
  FileText,
  Plus,
  Search,
  Send,
  X,
  XCircle,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Quote } from '@/domain/entities/quote'
import type { QuoteItem } from '@/domain/entities/quote-item'
import type { QuoteStatus } from '@/domain/enums/quote-status'
import { QUOTE_STATUS } from '@/domain/enums/quote-status'
import { BUSINESS_CONFIG } from '@/config/business'
import { formatMoney } from '@/domain/value-objects/money'
import {
  createQuote,
  getQuoteDetails,
  getQuotes,
  updateQuote,
  updateQuoteStatus,
} from '@/features/quotes/services/quote.service'
import type {
  QuoteFormInput,
  QuoteFormValues,
} from '@/features/quotes/schemas/quote.schema'
import { QuoteFormDialog } from '@/features/quotes/components/quote-form-dialog'
import { getActiveCustomers } from '@/features/customers/services/customer.service'
import { getActiveProducts } from '@/features/products/services/product.service'
import { getOpenOpportunities } from '@/features/opportunities/services/opportunity.service'

type StatusFilter = 'all' | QuoteStatus

interface QuoteDetails {
  quote: Quote
  items: QuoteItem[]
}

const statusLabels: Record<QuoteStatus, string> = {
  [QUOTE_STATUS.DRAFT]: 'Borrador',
  [QUOTE_STATUS.SENT]: 'Enviada',
  [QUOTE_STATUS.ACCEPTED]: 'Aceptada',
  [QUOTE_STATUS.REJECTED]: 'Rechazada',
  [QUOTE_STATUS.EXPIRED]: 'Vencida',
}

const statusStyles: Record<QuoteStatus, string> = {
  [QUOTE_STATUS.DRAFT]: 'border-[#D9DEDF] bg-[#F0F1F1] text-[#68747A]',
  [QUOTE_STATUS.SENT]: 'border-[#C9D8E4] bg-[#EAF0F5] text-[#355A76]',
  [QUOTE_STATUS.ACCEPTED]: 'border-[#C8DED3] bg-[#EAF3EE] text-[#35664D]',
  [QUOTE_STATUS.REJECTED]: 'border-[#E8CCCC] bg-[#F8EEEE] text-[#985252]',
  [QUOTE_STATUS.EXPIRED]: 'border-[#E5D9C6] bg-[#F5F0E8] text-[#866A43]',
}

function StatCard({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string
  value: string | number
  description: string
  icon: LucideIcon
}) {
  return (
    <article className="rounded-2xl border border-[#E2E6E7] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[#68747A]">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-[#29465B]">{value}</p>
          <p className="mt-1 text-xs text-[#929DA5]">{description}</p>
        </div>
        <span className="rounded-xl bg-[#E9EEF0] p-3 text-[#3B5A70]">
          <Icon size={21} />
        </span>
      </div>
    </article>
  )
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(BUSINESS_CONFIG.LOCALE, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: BUSINESS_CONFIG.DEFAULT_TIMEZONE,
  }).format(new Date(value))
}

function QuotesPage() {
  const queryClient = useQueryClient()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingDetails, setEditingDetails] = useState<QuoteDetails | null>(null)
  const [viewingDetails, setViewingDetails] = useState<QuoteDetails | null>(null)
  const [statusToChange, setStatusToChange] = useState<{
    quote: Quote
    nextStatus: QuoteStatus
  } | null>(null)

  const quotesQuery = useQuery({
    queryKey: ['quotes', search],
    queryFn: async () => getQuotes(search),
  })

  const summaryQuery = useQuery({
    queryKey: ['quotes', 'summary'],
    queryFn: async () => getQuotes(),
  })

  const customersQuery = useQuery({
    queryKey: ['quotes', 'customers'],
    queryFn: async () => getActiveCustomers(),
  })

  const productsQuery = useQuery({
    queryKey: ['quotes', 'products'],
    queryFn: async () => getActiveProducts(),
  })

  const opportunitiesQuery = useQuery({
    queryKey: ['quotes', 'opportunities'],
    queryFn: async () => getOpenOpportunities(),
  })

  const quotes = quotesQuery.data ?? []
  const allQuotes = summaryQuery.data ?? []
  const customers = customersQuery.data ?? []
  const products = productsQuery.data ?? []
  const opportunities = opportunitiesQuery.data ?? []

  const filteredQuotes = useMemo(
    () =>
      quotes.filter(
        (quote) => statusFilter === 'all' || quote.status === statusFilter,
      ),
    [quotes, statusFilter],
  )

  const draftCount = allQuotes.filter(
    (quote) => quote.status === QUOTE_STATUS.DRAFT,
  ).length

  const sentCount = allQuotes.filter(
    (quote) => quote.status === QUOTE_STATUS.SENT,
  ).length

  const acceptedRevenue = allQuotes
    .filter((quote) => quote.status === QUOTE_STATUS.ACCEPTED)
    .reduce((total, quote) => total + quote.total, 0)

  const invalidateQuotes = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['quotes'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ])
  }

  const createMutation = useMutation({
    mutationFn: async (values: QuoteFormValues) => createQuote(values),
    onSuccess: async () => {
      await invalidateQuotes()
      setIsFormOpen(false)
      toast.success('Cotización creada correctamente.')
    },
    onError: (error: Error) => toast.error(error.message),
  })

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      values,
    }: {
      id: string
      values: QuoteFormValues
    }) => updateQuote(id, values),
    onSuccess: async () => {
      await invalidateQuotes()
      setIsFormOpen(false)
      setEditingDetails(null)
      toast.success('Cotización actualizada correctamente.')
    },
    onError: (error: Error) => toast.error(error.message),
  })

  const statusMutation = useMutation({
    mutationFn: async ({
      id,
      nextStatus,
    }: {
      id: string
      nextStatus: QuoteStatus
    }) => updateQuoteStatus(id, nextStatus),
    onSuccess: async () => {
      await invalidateQuotes()
      setStatusToChange(null)
      toast.success('Estado de la cotización actualizado.')
    },
    onError: (error: Error) => toast.error(error.message),
  })

  const getCustomerName = (customerId: string) => {
    const customer = customers.find((item) => item.id === customerId)

    if (!customer) {
      return 'Cliente no disponible'
    }

    return customer.companyName || `${customer.firstName} ${customer.lastName}`
  }

  const openEditForm = (quote: Quote) => {
    const details = getQuoteDetails(quote.id)

    if (!details) {
      toast.error('No se encontró la cotización seleccionada.')
      return
    }

    if (details.quote.status !== QUOTE_STATUS.DRAFT) {
      toast.error('Solo puedes editar cotizaciones en borrador.')
      return
    }

    setEditingDetails(details)
    setViewingDetails(null)
    setIsFormOpen(true)
  }

  const openDetails = (quote: Quote) => {
    const details = getQuoteDetails(quote.id)

    if (!details) {
      toast.error('No se encontró la cotización seleccionada.')
      return
    }

    setViewingDetails(details)
  }

  const getInitialValues = (details: QuoteDetails): QuoteFormInput => ({
    customerId: details.quote.customerId,
    opportunityId: details.quote.opportunityId ?? '',
    validUntil: details.quote.validUntil.slice(0, 10),
    notes: details.quote.notes ?? '',
    items: details.items.map((item) => ({
      productId: item.productId ?? '',
      quantity: item.quantity,
      description: item.description ?? '',
    })),
  })

  const handleFormSubmit = async (values: QuoteFormValues) => {
    if (editingDetails) {
      await updateMutation.mutateAsync({
        id: editingDetails.quote.id,
        values,
      })
      return
    }

    await createMutation.mutateAsync(values)
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  const isLoading =
    quotesQuery.isLoading ||
    customersQuery.isLoading ||
    productsQuery.isLoading ||
    opportunitiesQuery.isLoading

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#929DA5]">
            Gestión comercial
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-[#29465B]">
            Cotizaciones
          </h1>
          <p className="mt-1 text-sm text-[#68747A]">
            Crea propuestas comerciales, administra su vigencia y registra la
            respuesta de tus clientes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingDetails(null)
            setIsFormOpen(true)
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#29465B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3B5A70]"
        >
          <Plus size={18} />
          Nueva cotización
        </button>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Cotizaciones registradas"
          value={allQuotes.length}
          description="Total de propuestas comerciales"
          icon={FileText}
        />
        <StatCard
          label="En borrador"
          value={draftCount}
          description="Pendientes de envío"
          icon={Clock3}
        />
        <StatCard
          label="Enviadas"
          value={sentCount}
          description="Pendientes de respuesta"
          icon={Send}
        />
        <StatCard
          label="Ingresos aceptados"
          value={formatMoney(acceptedRevenue)}
          description="Total de cotizaciones aceptadas"
          icon={CircleDollarSign}
        />
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#E2E6E7] bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-[#E8EBEC] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold text-[#29465B]">
              Registro de cotizaciones
            </h2>
            <p className="mt-1 text-xs text-[#929DA5]">
              Consulta los importes, fechas y estados de cada propuesta.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 sm:w-64">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#929DA5]"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar por número o cliente..."
                className="w-full rounded-lg border border-[#D9DEDF] bg-white py-2.5 pl-9 pr-3 text-sm text-[#263331] outline-none transition placeholder:text-[#929DA5] focus:border-[#3B5A70] focus:ring-2 focus:ring-[#3B5A70]/10"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              aria-label="Filtrar por estado"
              className="rounded-lg border border-[#D9DEDF] bg-white px-3 py-2.5 text-sm text-[#46535D] outline-none focus:border-[#3B5A70]"
            >
              <option value="all">Todos los estados</option>
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-[#F7F8F7] text-xs uppercase tracking-wide text-[#77838A]">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Cotización</th>
                <th className="px-5 py-3.5 font-semibold">Cliente</th>
                <th className="px-5 py-3.5 font-semibold">Creación</th>
                <th className="px-5 py-3.5 font-semibold">Vencimiento</th>
                <th className="px-5 py-3.5 text-right font-semibold">Total</th>
                <th className="px-5 py-3.5 font-semibold">Estado</th>
                <th className="px-5 py-3.5 text-right font-semibold">Acciones</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#EDF0F0]">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#929DA5]">
                    Cargando cotizaciones...
                  </td>
                </tr>
              ) : filteredQuotes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <FileText
                      className="mx-auto mb-2 text-[#B3BCC1]"
                      size={28}
                    />
                    <p className="font-medium text-[#46535D]">
                      No se encontraron cotizaciones
                    </p>
                    <p className="mt-1 text-xs text-[#929DA5]">
                      Ajusta la búsqueda o registra una nueva cotización.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredQuotes.map((quote) => (
                  <tr key={quote.id} className="transition hover:bg-[#FAFBFA]">
                    <td className="whitespace-nowrap px-5 py-4">
                      <p className="font-semibold text-[#29465B]">
                        {quote.quoteNumber}
                      </p>
                      <p className="mt-0.5 text-xs text-[#929DA5]">
                        {quote.notes ? 'Con observaciones' : 'Sin observaciones'}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[#46535D]">
                      {getCustomerName(quote.customerId)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-[#68747A]">
                      {formatDate(quote.createdAt)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-[#68747A]">
                      {formatDate(quote.validUntil)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-[#29465B]">
                      {formatMoney(quote.total)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[quote.status]}`}
                      >
                        {statusLabels[quote.status]}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openDetails(quote)}
                          title="Ver cotización"
                          aria-label={`Ver ${quote.quoteNumber}`}
                          className="rounded-lg p-2 text-[#68747A] transition hover:bg-[#EAF0F3] hover:text-[#29465B]"
                        >
                          <Eye size={17} />
                        </button>

                        {quote.status === QUOTE_STATUS.DRAFT && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditForm(quote)}
                              title="Editar borrador"
                              aria-label={`Editar ${quote.quoteNumber}`}
                              className="rounded-lg p-2 text-[#68747A] transition hover:bg-[#EAF0F3] hover:text-[#29465B]"
                            >
                              <Edit size={17} />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setStatusToChange({
                                  quote,
                                  nextStatus: QUOTE_STATUS.SENT,
                                })
                              }
                              title="Enviar cotización"
                              aria-label={`Enviar ${quote.quoteNumber}`}
                              className="rounded-lg p-2 text-[#68747A] transition hover:bg-[#EAF0F3] hover:text-[#29465B]"
                            >
                              <Send size={17} />
                            </button>
                          </>
                        )}

                        {quote.status === QUOTE_STATUS.SENT && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setStatusToChange({
                                  quote,
                                  nextStatus: QUOTE_STATUS.ACCEPTED,
                                })
                              }
                              title="Marcar como aceptada"
                              aria-label={`Aceptar ${quote.quoteNumber}`}
                              className="rounded-lg p-2 text-[#4B7A60] transition hover:bg-[#EAF3EE]"
                            >
                              <CheckCircle2 size={17} />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setStatusToChange({
                                  quote,
                                  nextStatus: QUOTE_STATUS.REJECTED,
                                })
                              }
                              title="Marcar como rechazada"
                              aria-label={`Rechazar ${quote.quoteNumber}`}
                              className="rounded-lg p-2 text-[#A45B5B] transition hover:bg-[#F8EEEE]"
                            >
                              <XCircle size={17} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2 border-t border-[#E8EBEC] px-5 py-3 text-xs text-[#929DA5] sm:flex-row sm:items-center sm:justify-between">
          <span>
            Mostrando {filteredQuotes.length} de {quotes.length} cotizaciones
          </span>
          <span>Importes expresados en quetzales (GTQ), IVA incluido.</span>
        </div>
      </section>

      {isFormOpen && (
        <QuoteFormDialog
          customers={customers}
          products={products}
          opportunities={opportunities}
          initialValues={
            editingDetails ? getInitialValues(editingDetails) : undefined
          }
          title={editingDetails ? 'Editar cotización' : 'Crear cotización'}
          submitLabel={editingDetails ? 'Guardar cambios' : 'Crear cotización'}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            if (!isSubmitting) {
              setIsFormOpen(false)
              setEditingDetails(null)
            }
          }}
          isSubmitting={isSubmitting}
        />
      )}

      {viewingDetails && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#192D35]/45 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setViewingDetails(null)
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="quote-detail-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E4E8EA] bg-[#F7F5EF] shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-[#E1E5E5] px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#929DA5]">
                  Detalle de cotización
                </p>
                <h2
                  id="quote-detail-title"
                  className="mt-1 text-xl font-semibold text-[#29465B]"
                >
                  {viewingDetails.quote.quoteNumber}
                </h2>
                <p className="mt-1 text-sm text-[#68747A]">
                  {getCustomerName(viewingDetails.quote.customerId)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setViewingDetails(null)}
                aria-label="Cerrar detalle"
                className="rounded-lg p-2 text-[#68747A] transition hover:bg-[#E8ECEC]"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 px-6 py-5">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#E1E5E5] bg-white p-3">
                  <p className="text-xs text-[#929DA5]">Fecha de creación</p>
                  <p className="mt-1 text-sm font-medium text-[#354441]">
                    {formatDate(viewingDetails.quote.createdAt)}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E1E5E5] bg-white p-3">
                  <p className="text-xs text-[#929DA5]">Válida hasta</p>
                  <p className="mt-1 text-sm font-medium text-[#354441]">
                    {formatDate(viewingDetails.quote.validUntil)}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E1E5E5] bg-white p-3">
                  <p className="text-xs text-[#929DA5]">Estado</p>
                  <span
                    className={`mt-1 inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[viewingDetails.quote.status]}`}
                  >
                    {statusLabels[viewingDetails.quote.status]}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-semibold text-[#29465B]">
                  Artículos cotizados
                </h3>

                <div className="overflow-hidden rounded-xl border border-[#E1E5E5] bg-white">
                  <div className="grid grid-cols-[minmax(0,1fr)_65px_105px] gap-3 bg-[#EEF1F1] px-4 py-3 text-xs font-semibold text-[#68747A]">
                    <span>Producto o servicio</span>
                    <span className="text-right">Cant.</span>
                    <span className="text-right">Total</span>
                  </div>

                  {viewingDetails.items.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-[minmax(0,1fr)_65px_105px] gap-3 border-t border-[#EDF0F0] px-4 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#354441]">
                          {item.productName}
                        </p>
                        {item.description && (
                          <p className="mt-0.5 truncate text-xs text-[#929DA5]">
                            {item.description}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-[#929DA5]">
                          {formatMoney(item.unitPrice)} por unidad
                        </p>
                      </div>

                      <span className="text-right text-[#68747A]">
                        {item.quantity}
                      </span>

                      <span className="text-right font-medium text-[#354441]">
                        {formatMoney(item.total)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ml-auto max-w-xs space-y-2 rounded-xl border border-[#DCE2E4] bg-[#EEF1F1] p-4 text-sm">
                <div className="flex justify-between gap-4 text-[#68747A]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#354441]">
                    {formatMoney(viewingDetails.quote.subtotal)}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-[#68747A]">
                  <span>IVA ({viewingDetails.quote.taxRate * 100}%)</span>
                  <span className="font-medium text-[#354441]">
                    {formatMoney(viewingDetails.quote.taxAmount)}
                  </span>
                </div>

                <div className="flex justify-between gap-4 border-t border-[#D3DADB] pt-3 text-base">
                  <span className="font-semibold text-[#29465B]">Total</span>
                  <span className="font-bold text-[#29465B]">
                    {formatMoney(viewingDetails.quote.total)}
                  </span>
                </div>
              </div>

              {viewingDetails.quote.notes && (
                <div className="rounded-xl border border-[#E1E5E5] bg-white p-4">
                  <h3 className="text-sm font-semibold text-[#29465B]">Notas</h3>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-[#68747A]">
                    {viewingDetails.quote.notes}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-[#E1E5E5] px-6 py-4">
              <button
                type="button"
                onClick={() => setViewingDetails(null)}
                className="rounded-lg bg-[#29465B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3B5A70]"
              >
                Cerrar
              </button>
            </div>
          </section>
        </div>
      )}

      {statusToChange && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#192D35]/45 p-4 backdrop-blur-sm">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="quote-status-title"
            className="w-full max-w-md rounded-2xl border border-[#E4E8EA] bg-white p-6 shadow-2xl"
          >
            <div className="flex size-11 items-center justify-center rounded-xl bg-[#E9EEF0] text-[#3B5A70]">
              {statusToChange.nextStatus === QUOTE_STATUS.SENT ? (
                <Send size={20} />
              ) : statusToChange.nextStatus === QUOTE_STATUS.ACCEPTED ? (
                <CheckCircle2 size={20} />
              ) : (
                <XCircle size={20} />
              )}
            </div>

            <h2
              id="quote-status-title"
              className="mt-4 text-lg font-semibold text-[#29465B]"
            >
              {statusToChange.nextStatus === QUOTE_STATUS.SENT
                ? 'Enviar cotización'
                : statusToChange.nextStatus === QUOTE_STATUS.ACCEPTED
                  ? 'Aceptar cotización'
                  : 'Rechazar cotización'}
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#68747A]">
              ¿Confirmas que deseas cambiar la cotización{' '}
              <strong className="font-semibold text-[#354441]">
                {statusToChange.quote.quoteNumber}
              </strong>{' '}
              al estado{' '}
              <strong className="font-semibold text-[#354441]">
                {statusLabels[statusToChange.nextStatus].toLowerCase()}
              </strong>
              ?
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setStatusToChange(null)}
                disabled={statusMutation.isPending}
                className="rounded-lg border border-[#C5C9CC] px-4 py-2.5 text-sm font-medium text-[#46535D] transition hover:bg-[#F3F5F5] disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={() =>
                  statusMutation.mutate({
                    id: statusToChange.quote.id,
                    nextStatus: statusToChange.nextStatus,
                  })
                }
                disabled={statusMutation.isPending}
                className="rounded-lg bg-[#29465B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3B5A70] disabled:opacity-50"
              >
                {statusMutation.isPending ? 'Actualizando...' : 'Confirmar'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export { QuotesPage }
