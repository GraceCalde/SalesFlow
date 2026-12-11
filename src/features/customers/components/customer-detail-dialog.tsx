import {
  Building2,
  CalendarDays,
  Mail,
  MapPin,
  Pencil,
  Phone,
  UserRound,
  X,
} from 'lucide-react'
import {
  CUSTOMER_STATUS,
  CUSTOMER_TYPE,
} from '@/domain/entities/customer'
import type { Customer } from '@/domain/entities/customer'

interface CustomerDetailDialogProps {
  customer: Customer
  onClose: () => void
  onEdit: () => void
}

function formatDate(date: string): string {
  return new Intl.DateTimeFormat('es-GT', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date))
}

function CustomerDetailDialog({
  customer,
  onClose,
  onEdit,
}: CustomerDetailDialogProps) {
  const isCompany = customer.type === CUSTOMER_TYPE.COMPANY
  const isActive = customer.status === CUSTOMER_STATUS.ACTIVE

  const fullName = `${customer.firstName} ${customer.lastName}`

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#192D35]/45 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="customer-detail-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E4E8EA] bg-[#F7F5EF] shadow-2xl"
      >
        <header className="flex items-start justify-between border-b border-[#E1E5E5] px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#929DA5]">
              Gestión comercial
            </p>
            <h2
              id="customer-detail-title"
              className="mt-1 text-xl font-semibold text-[#29465B]"
            >
              Información del cliente
            </h2>
            <p className="mt-1 text-sm text-[#68747A]">
              Consulta los datos registrados en SalesFlow.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalles"
            className="flex size-9 items-center justify-center rounded-lg text-[#68747A] transition hover:bg-[#EAEEF0] hover:text-[#29465B]"
          >
            <X size={19} />
          </button>
        </header>

        <div className="space-y-6 px-6 py-6">
          <div className="flex flex-col gap-4 rounded-xl border border-[#E1E5E5] bg-white p-5 sm:flex-row sm:items-center">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-[#EAEEF0] text-[#29465B]">
              {isCompany ? (
                <Building2 size={25} />
              ) : (
                <UserRound size={25} />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-semibold text-[#29465B]">
                {customer.companyName || fullName}
              </h3>
              {customer.companyName && (
                <p className="mt-1 text-sm text-[#68747A]">{fullName}</p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#EAEEF0] px-2.5 py-1 text-xs font-medium text-[#46535D]">
                  {isCompany ? 'Empresa' : 'Individual'}
                </span>
                <span
                  className={
                    isActive
                      ? 'rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700'
                      : 'rounded-full bg-[#EAEEF0] px-2.5 py-1 text-xs font-medium text-[#59636A]'
                  }
                >
                  {isActive ? 'Activo' : 'Inactivo'}
                </span>
              </div>
            </div>
          </div>

          <section>
            <h3 className="text-sm font-semibold text-[#29465B]">
              Información de contacto
            </h3>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <DetailItem
                icon={<UserRound size={16} />}
                label="Nombre completo"
                value={fullName}
              />
              <DetailItem
                icon={<Mail size={16} />}
                label="Correo electrónico"
                value={customer.email}
              />
              <DetailItem
                icon={<Phone size={16} />}
                label="Teléfono"
                value={customer.phone}
              />
              <DetailItem
                icon={<MapPin size={16} />}
                label="Ciudad"
                value={customer.city}
              />
              <DetailItem
                icon={<MapPin size={16} />}
                label="Dirección"
                value={customer.address}
                fullWidth
              />
              {isCompany && (
                <DetailItem
                  icon={<Building2 size={16} />}
                  label="Razón social"
                  value={customer.companyName}
                  fullWidth
                />
              )}
              <DetailItem
                icon={<UserRound size={16} />}
                label="NIT"
                value={customer.taxId}
              />
            </div>
          </section>

          {customer.notes && (
            <section>
              <h3 className="text-sm font-semibold text-[#29465B]">
                Notas
              </h3>
              <p className="mt-3 rounded-xl border border-[#E1E5E5] bg-white p-4 text-sm leading-relaxed whitespace-pre-wrap text-[#59636A]">
                {customer.notes}
              </p>
            </section>
          )}

          <section>
            <h3 className="text-sm font-semibold text-[#29465B]">
              Registro
            </h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <DetailItem
                icon={<CalendarDays size={16} />}
                label="Fecha de creación"
                value={formatDate(customer.createdAt)}
              />
              <DetailItem
                icon={<CalendarDays size={16} />}
                label="Última actualización"
                value={formatDate(customer.updatedAt)}
              />
            </div>
          </section>
        </div>

        <footer className="flex flex-col-reverse gap-3 border-t border-[#E1E5E5] px-6 py-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#C5C9CC] bg-white px-5 py-2.5 text-sm font-medium text-[#46535D] transition hover:bg-[#EAEEF0]"
          >
            Cerrar
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#29465B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3B5A70]"
          >
            <Pencil size={15} />
            Editar cliente
          </button>
        </footer>
      </section>
    </div>
  )
}

interface DetailItemProps {
  icon: React.ReactNode
  label: string
  value?: string
  fullWidth?: boolean
}

function DetailItem({
  icon,
  label,
  value,
  fullWidth = false,
}: DetailItemProps) {
  return (
    <div className={fullWidth ? 'sm:col-span-2' : ''}>
      <p className="flex items-center gap-2 text-xs font-medium text-[#929DA5]">
        {icon}
        {label}
      </p>
      <p className="mt-1.5 break-words text-sm text-[#354441]">
        {value?.trim() || 'No especificado'}
      </p>
    </div>
  )
}

export { CustomerDetailDialog }
