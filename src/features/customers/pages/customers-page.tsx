import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  Building2,
  Eye,
  Mail,
  Pencil,
  Phone,
  Plus,
  Power,
  Search,
  Users,
  X,
} from 'lucide-react'
import {
  CUSTOMER_STATUS,
  CUSTOMER_TYPE,
} from '@/domain/entities/customer'
import type { Customer } from '@/domain/entities/customer'
import {
  createCustomer,
  getCustomers,
  updateCustomer,
  updateCustomerStatus,
} from '@/features/customers/services/customer.service'
import { CustomerDetailDialog } from '@/features/customers/components/customer-detail-dialog'
import { CustomerFormDialog } from '@/features/customers/components/customer-form-dialog'
import type { CustomerFormValues } from '@/features/customers/schemas/customer.schema'

export function CustomersPage() {
  const [search, setSearch] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null)
  const [customerToToggle, setCustomerToToggle] = useState<Customer | null>(null)

  const queryClient = useQueryClient()

  const {
    data: customers = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ['customers', search],
    queryFn: () => getCustomers(search),
  })

  const createMutation = useMutation({
    mutationFn: async (values: CustomerFormValues) => createCustomer(values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['customers'] })
      setIsFormOpen(false)
      toast.success('Cliente registrado correctamente.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'No fue posible registrar el cliente.')
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      values,
    }: {
      id: string
      values: CustomerFormValues
    }) => updateCustomer(id, values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['customers'] })
      setIsFormOpen(false)
      setEditingCustomer(null)
      setViewingCustomer(null)
      toast.success('Cliente actualizado correctamente.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'No fue posible actualizar el cliente.')
    },
  })

  const statusMutation = useMutation({
    mutationFn: async (customer: Customer) => {
      const newStatus =
        customer.status === CUSTOMER_STATUS.ACTIVE
          ? CUSTOMER_STATUS.INACTIVE
          : CUSTOMER_STATUS.ACTIVE

      return updateCustomerStatus(customer.id, newStatus)
    },
    onSuccess: async (_, customer) => {
      await queryClient.invalidateQueries({ queryKey: ['customers'] })
      setCustomerToToggle(null)

      if (customer.status === CUSTOMER_STATUS.ACTIVE) {
        toast.success('Cliente desactivado correctamente.')
      } else {
        toast.success('Cliente reactivado correctamente.')
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || 'No fue posible cambiar el estado del cliente.')
    },
  })

  function handleCreateClick() {
    setEditingCustomer(null)
    setViewingCustomer(null)
    setIsFormOpen(true)
  }

  function handleEditClick(customer: Customer) {
    setViewingCustomer(null)
    setEditingCustomer(customer)
    setIsFormOpen(true)
  }

  function handleCancelForm() {
    setIsFormOpen(false)
    setEditingCustomer(null)
  }

  function handleSaveCustomer(values: CustomerFormValues) {
    if (editingCustomer) {
      updateMutation.mutate({
        id: editingCustomer.id,
        values,
      })
      return
    }

    createMutation.mutate(values)
  }

  function handleConfirmStatusChange() {
    if (!customerToToggle) return
    statusMutation.mutate(customerToToggle)
  }

  const initialValues: CustomerFormValues | undefined = editingCustomer
    ? {
        type: editingCustomer.type,
        firstName: editingCustomer.firstName,
        lastName: editingCustomer.lastName,
        companyName: editingCustomer.companyName ?? '',
        email: editingCustomer.email,
        phone: editingCustomer.phone,
        taxId: editingCustomer.taxId ?? '',
        address: editingCustomer.address ?? '',
        city: editingCustomer.city ?? '',
        notes: editingCustomer.notes ?? '',
      }
    : undefined

  const isSubmitting =
    createMutation.isPending || updateMutation.isPending

  const isDeactivating =
    customerToToggle?.status === CUSTOMER_STATUS.ACTIVE

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#929DA5] uppercase">
            Gestión comercial
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#29465B]">
            Tu cartera de clientes
          </h2>
          <p className="mt-2 text-sm text-[#777C78]">
            Administra la información y las relaciones con tus clientes.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreateClick}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#29465B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#3B5A70]"
        >
          <Plus size={16} />
          Nuevo cliente
        </button>
      </section>

      <section className="rounded-xl border border-[#E5E2D9] bg-white p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-semibold text-[#263331]">
              Directorio de clientes
            </h3>
            <p className="mt-1 text-xs text-[#929DA5]">
              Consulta y localiza los registros de tu cartera.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={16}
              className="absolute top-1/2 left-3 -translate-y-1/2 text-[#929DA5]"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar cliente..."
              aria-label="Buscar clientes"
              className="h-10 w-full rounded-lg border border-[#E5E2D9] bg-[#F7F5EF] pr-3 pl-9 text-sm text-[#354441] outline-none transition focus:border-[#29465B] focus:ring-2 focus:ring-[#29465B]/10"
            />
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 border-b border-[#E5E2D9] pb-4">
          <div className="flex size-8 items-center justify-center rounded-lg bg-[#EAEEF0] text-[#29465B]">
            <Users size={16} />
          </div>
          <span className="text-sm font-medium text-[#46535D]">
            {isPending ? 'Consultando...' : `${customers.length} clientes`}
          </span>
        </div>

        {isPending ? (
          <div className="space-y-3 py-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-16 animate-pulse rounded-lg bg-[#F0EEE7]"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-red-600">
              No fue posible cargar los clientes.
            </p>
            <p className="mt-1 text-xs text-[#929DA5]">
              Comprueba la persistencia local e intenta nuevamente.
            </p>
          </div>
        ) : customers.length === 0 ? (
          <div className="py-14 text-center">
            <Users
              size={30}
              className="mx-auto text-[#B0B8BD]"
              strokeWidth={1.5}
            />
            <p className="mt-3 text-sm font-medium text-[#59636A]">
              {search
                ? 'No se encontraron clientes'
                : 'Todavía no hay clientes registrados'}
            </p>
            <p className="mt-1 text-xs text-[#929DA5]">
              {search
                ? 'Prueba con otro nombre, empresa o correo electrónico.'
                : 'Los nuevos clientes aparecerán en este directorio.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead>
                <tr className="text-[11px] font-semibold tracking-wide text-[#777C78] uppercase">
                  <th className="px-3 py-4">Cliente</th>
                  <th className="px-3 py-4">Contacto</th>
                  <th className="px-3 py-4">Tipo</th>
                  <th className="px-3 py-4">Estado</th>
                  <th className="px-3 py-4 text-right">Acciones</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5E2D9]">
                {customers.map((customer) => {
                  const isActive =
                    customer.status === CUSTOMER_STATUS.ACTIVE

                  const displayName = [
                    customer.firstName,
                    customer.lastName,
                  ]
                    .filter(Boolean)
                    .join(' ')

                  const isCompany = customer.type === CUSTOMER_TYPE.COMPANY
                  const customerLabel = customer.companyName || displayName

                  return (
                    <tr
                      key={customer.id}
                      className="transition-colors hover:bg-[#FAF9F6]"
                    >
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EAEEF0] text-[#29465B]">
                            {isCompany ? (
                              <Building2 size={16} />
                            ) : (
                              <Users size={16} />
                            )}
                          </div>

                          <div>
                            <p className="text-sm font-medium text-[#354441]">
                              {customerLabel}
                            </p>
                            {customer.companyName && (
                              <p className="mt-0.5 text-xs text-[#929DA5]">
                                {displayName}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 text-xs text-[#59636A]">
                            <Mail size={13} className="text-[#929DA5]" />
                            {customer.email}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-[#929DA5]">
                            <Phone size={13} />
                            {customer.phone || 'Sin teléfono'}
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <span className="text-xs text-[#59636A]">
                          {isCompany ? 'Empresa' : 'Individual'}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={
                            isActive
                              ? 'inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700'
                              : 'inline-flex rounded-full bg-[#EAEEF0] px-2.5 py-1 text-xs font-medium text-[#59636A]'
                          }
                        >
                          {isActive ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingCustomer(customer)}
                            aria-label={`Ver detalles de ${customerLabel}`}
                            title="Ver detalles"
                            className="inline-flex size-9 items-center justify-center rounded-lg text-[#59636A] transition hover:bg-[#EAEEF0] hover:text-[#29465B]"
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleEditClick(customer)}
                            aria-label={`Editar ${customerLabel}`}
                            title="Editar cliente"
                            className="inline-flex size-9 items-center justify-center rounded-lg text-[#59636A] transition hover:bg-[#EAEEF0] hover:text-[#29465B]"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setCustomerToToggle(customer)}
                            disabled={statusMutation.isPending}
                            aria-label={`${isActive ? 'Desactivar' : 'Reactivar'} ${customerLabel}`}
                            title={isActive ? 'Desactivar cliente' : 'Reactivar cliente'}
                            className={`inline-flex size-9 items-center justify-center rounded-lg transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              isActive
                                ? 'text-[#929DA5] hover:bg-red-50 hover:text-red-600'
                                : 'text-[#59636A] hover:bg-emerald-50 hover:text-emerald-700'
                            }`}
                          >
                            <Power size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {viewingCustomer && (
        <CustomerDetailDialog
          customer={viewingCustomer}
          onClose={() => setViewingCustomer(null)}
          onEdit={() => handleEditClick(viewingCustomer)}
        />
      )}

      {isFormOpen && (
        <CustomerFormDialog
          key={editingCustomer?.id ?? 'new-customer'}
          initialValues={initialValues}
          title={
            editingCustomer ? 'Editar cliente' : 'Registrar nuevo cliente'
          }
          submitLabel={
            editingCustomer ? 'Guardar cambios' : 'Registrar cliente'
          }
          onSubmit={handleSaveCustomer}
          onCancel={handleCancelForm}
          isSubmitting={isSubmitting}
        />
      )}

      {customerToToggle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#192D45]/45 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setCustomerToToggle(null)
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-status-title"
            className="w-full max-w-md rounded-2xl border border-[#E5E2D9] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div className={`flex size-11 items-center justify-center rounded-xl ${
                isDeactivating
                  ? 'bg-red-50 text-red-600'
                  : 'bg-emerald-50 text-emerald-700'
              }`}>
                <Power size={20} />
              </div>

              <button
                type="button"
                onClick={() => setCustomerToToggle(null)}
                disabled={statusMutation.isPending}
                aria-label="Cerrar confirmación"
                className="rounded-lg p-2 text-[#929DA5] transition hover:bg-[#F0EEE7] hover:text-[#29465B]"
              >
                <X size={18} />
              </button>
            </div>

            <h3
              id="customer-status-title"
              className="mt-5 text-lg font-semibold text-[#29465B]"
            >
              {isDeactivating ? '¿Desactivar cliente?' : '¿Reactivar cliente?'}
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#59636A]">
              {isDeactivating
                ? `Vas a desactivar a ${customerToToggle.companyName || `${customerToToggle.firstName} ${customerToToggle.lastName}`}. El registro y toda su información se conservarán.`
                : `Vas a reactivar a ${customerToToggle.companyName || `${customerToToggle.firstName} ${customerToToggle.lastName}`}. Volverá a estar disponible como cliente activo.`}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setCustomerToToggle(null)}
                disabled={statusMutation.isPending}
                className="rounded-lg border border-[#E5E2D9] px-4 py-2.5 text-sm font-medium text-[#59636A] transition hover:bg-[#F7F5EF] disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleConfirmStatusChange}
                disabled={statusMutation.isPending}
                className={`rounded-lg px-4 py-2.5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  isDeactivating
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-[#29465B] hover:bg-[#3B5A70]'
                }`}
              >
                {statusMutation.isPending
                  ? 'Procesando...'
                  : isDeactivating
                    ? 'Sí, desactivar'
                    : 'Sí, reactivar'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
