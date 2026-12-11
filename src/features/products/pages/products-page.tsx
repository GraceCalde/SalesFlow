import { useMemo, useState } from 'react'
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  Archive,
  CheckCircle2,
  CircleDollarSign,
  Edit,
  Eye,
  Package,
  Plus,
  Power,
  Search,
  Tag,
  X,
} from 'lucide-react'
import type { Product } from '@/domain/entities/product'
import { PRODUCT_STATUS } from '@/domain/entities/product'
import {
  createProduct,
  getProductCategories,
  getProducts,
  updateProduct,
  updateProductStatus,
} from '@/features/products/services/product.service'
import type { ProductFormInput, ProductFormValues } from '@/features/products/schemas/product.schema'
import { ProductFormDialog } from '@/features/products/components/product-form-dialog'
import { formatMoney } from '@/domain/value-objects/money'

type StatusFilter = 'all' | 'active' | 'inactive'

const statusLabels = {
  active: 'Activo',
  inactive: 'Inactivo',
} as const

const statusStyles = {
  active: 'border-[#C8DED3] bg-[#EAF3EE] text-[#35664D]',
  inactive: 'border-[#D9DEDF] bg-[#F0F1F1] text-[#68747A]',
} as const

function StatCard({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string
  value: string | number
  description: string
  icon: typeof Package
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

function ProductsPage() {
  const queryClient = useQueryClient()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null)
  const [productToChangeStatus, setProductToChangeStatus] =
    useState<Product | null>(null)

  const productsQuery = useQuery({
    queryKey: ['products', search],
    queryFn: () => getProducts(search),
  })

  const categoriesQuery = useQuery({
    queryKey: ['products', 'categories'],
    queryFn: getProductCategories,
  })

  const summaryQuery = useQuery({
    queryKey: ['products', 'summary'],
    queryFn: () => getProducts(),
  })

  const products = productsQuery.data ?? []
  const allProducts = summaryQuery.data ?? []
  const categories = categoriesQuery.data ?? []

  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        const matchesStatus =
          statusFilter === 'all' || product.status === statusFilter
        const matchesCategory =
          categoryFilter === 'all' || product.category === categoryFilter

        return matchesStatus && matchesCategory
      }),
    [products, statusFilter, categoryFilter],
  )

  const activeCount = allProducts.filter(
    (product) => product.status === PRODUCT_STATUS.ACTIVE,
  ).length

  const inactiveCount = allProducts.filter(
    (product) => product.status === PRODUCT_STATUS.INACTIVE,
  ).length

  const activeCatalogValue = allProducts
    .filter((product) => product.status === PRODUCT_STATUS.ACTIVE)
    .reduce((total, product) => total + product.price, 0)

  const invalidateProducts = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['products'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ])
  }

  const createMutation = useMutation({
    mutationFn: async (values: ProductFormValues) => createProduct(values),
    onSuccess: async () => {
      await invalidateProducts()
      setIsFormOpen(false)
      toast.success('Producto registrado correctamente.')
    },
    onError: (error: Error) => toast.error(error.message),
  })

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      values,
    }: {
      id: string
      values: ProductFormValues
    }) => updateProduct(id, values),
    onSuccess: async () => {
      await invalidateProducts()
      setIsFormOpen(false)
      setEditingProduct(null)
      toast.success('Producto actualizado correctamente.')
    },
    onError: (error: Error) => toast.error(error.message),
  })

  const statusMutation = useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string
      status: Product['status']
    }) => updateProductStatus(id, status),
    onSuccess: async () => {
      await invalidateProducts()
      setProductToChangeStatus(null)
      toast.success('Estado del producto actualizado.')
    },
    onError: (error: Error) => toast.error(error.message),
  })

  const openCreateForm = () => {
    setEditingProduct(null)
    setIsFormOpen(true)
  }

  const openEditForm = (product: Product) => {
    setEditingProduct(product)
    setIsFormOpen(true)
    setViewingProduct(null)
  }

  const handleFormSubmit = async (values: ProductFormValues) => {
    if (editingProduct) {
      await updateMutation.mutateAsync({
        id: editingProduct.id,
        values,
      })
      return
    }

    await createMutation.mutateAsync(values)
  }

  const getInitialValues = (product: Product): ProductFormInput => ({
    name: product.name,
    description: product.description ?? '',
    sku: product.sku,
    category: product.category,
    price: (product.price / 100).toFixed(2),
    cost:
      product.cost !== undefined
        ? (product.cost / 100).toFixed(2)
        : '',
  })

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#929DA5]">
            Gestión comercial
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-[#29465B]">
            Productos y servicios
          </h1>
          <p className="mt-1 text-sm text-[#68747A]">
            Administra tu catálogo, precios y disponibilidad comercial.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#29465B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3B5A70]"
        >
          <Plus size={18} />
          Nuevo producto
        </button>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total de productos"
          value={allProducts.length}
          description="Registros del catálogo"
          icon={Package}
        />
        <StatCard
          label="Productos activos"
          value={activeCount}
          description="Disponibles para cotizar"
          icon={CheckCircle2}
        />
        <StatCard
          label="Productos inactivos"
          value={inactiveCount}
          description="No disponibles para cotizar"
          icon={Archive}
        />
        <StatCard
          label="Valor del catálogo"
          value={formatMoney(activeCatalogValue)}
          description="Suma de precios de productos activos"
          icon={CircleDollarSign}
        />
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#E2E6E7] bg-white shadow-sm">
        <div className="border-b border-[#E8EBEC] p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="font-semibold text-[#29465B]">
                Catálogo de productos
              </h2>
              <p className="mt-1 text-sm text-[#929DA5]">
                {filteredProducts.length} resultados encontrados
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:min-w-[560px]">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#929DA5]"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar por nombre, SKU o categoría..."
                  className="w-full rounded-lg border border-[#D9DEDF] bg-[#FAFBFA] py-2.5 pl-9 pr-3 text-sm text-[#263331] outline-none focus:border-[#3B5A70] focus:ring-2 focus:ring-[#3B5A70]/10"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="rounded-lg border border-[#D9DEDF] bg-[#FAFBFA] px-3 py-2.5 text-sm text-[#354441] outline-none focus:border-[#3B5A70]"
              >
                <option value="all">Todas las categorías</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { value: 'all', label: 'Todos' },
              { value: 'active', label: 'Activos' },
              { value: 'inactive', label: 'Inactivos' },
            ].map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setStatusFilter(filter.value as StatusFilter)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  statusFilter === filter.value
                    ? 'bg-[#29465B] text-white'
                    : 'border border-[#D9DEDF] bg-white text-[#68747A] hover:bg-[#F1F3F3]'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {productsQuery.isLoading || summaryQuery.isLoading ? (
          <div className="p-12 text-center text-sm text-[#929DA5]">
            Cargando catálogo...
          </div>
        ) : productsQuery.isError || summaryQuery.isError ? (
          <div className="p-12 text-center text-sm text-red-600">
            No fue posible cargar los productos.
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <Package size={36} className="text-[#C5C9CC]" />
            <p className="mt-3 font-medium text-[#46535D]">
              No se encontraron productos
            </p>
            <p className="mt-1 text-sm text-[#929DA5]">
              Prueba con otros filtros o registra un nuevo producto.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-[#F7F8F7]">
                <tr className="text-xs font-semibold uppercase tracking-wide text-[#929DA5]">
                  <th className="px-5 py-3">Producto</th>
                  <th className="px-5 py-3">SKU</th>
                  <th className="px-5 py-3">Categoría</th>
                  <th className="px-5 py-3 text-right">Precio</th>
                  <th className="px-5 py-3 text-right">Costo</th>
                  <th className="px-5 py-3">Estado</th>
                  <th className="px-5 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF0F0]">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="transition hover:bg-[#FAFBFA]">
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#29465B]">
                        {product.name}
                      </p>
                      <p className="mt-0.5 max-w-[240px] truncate text-xs text-[#929DA5]">
                        {product.description || 'Sin descripción'}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-md bg-[#F0F2F2] px-2 py-1 font-mono text-xs text-[#46535D]">
                        {product.sku}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-[#68747A]">
                      {product.category}
                    </td>
                    <td className="px-5 py-4 text-right text-sm font-semibold text-[#29465B]">
                      {formatMoney(product.price)}
                    </td>
                    <td className="px-5 py-4 text-right text-sm text-[#68747A]">
                      {product.cost !== undefined
                        ? formatMoney(product.cost)
                        : '—'}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[product.status]}`}
                      >
                        {statusLabels[product.status]}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          title="Ver producto"
                          onClick={() => setViewingProduct(product)}
                          className="rounded-lg p-2 text-[#68747A] transition hover:bg-[#E9EEF0] hover:text-[#29465B]"
                        >
                          <Eye size={17} />
                        </button>
                        <button
                          type="button"
                          title="Editar producto"
                          onClick={() => openEditForm(product)}
                          className="rounded-lg p-2 text-[#68747A] transition hover:bg-[#E9EEF0] hover:text-[#29465B]"
                        >
                          <Edit size={17} />
                        </button>
                        <button
                          type="button"
                          title={
                            product.status === PRODUCT_STATUS.ACTIVE
                              ? 'Desactivar producto'
                              : 'Activar producto'
                          }
                          onClick={() => setProductToChangeStatus(product)}
                          className="rounded-lg p-2 text-[#68747A] transition hover:bg-[#E9EEF0] hover:text-[#29465B]"
                        >
                          <Power size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {isFormOpen && (
        <ProductFormDialog
          key={editingProduct?.id ?? 'new-product'}
          initialValues={
            editingProduct ? getInitialValues(editingProduct) : undefined
          }
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setIsFormOpen(false)
            setEditingProduct(null)
          }}
          isSubmitting={isSubmitting}
          title={
            editingProduct ? 'Editar producto' : 'Registrar nuevo producto'
          }
          submitLabel={editingProduct ? 'Guardar cambios' : 'Registrar producto'}
        />
      )}

      {viewingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#192D35]/45 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-detail-title"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E4E8EA] bg-[#F7F5EF] shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-[#E1E5E5] px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#929DA5]">
                  Detalle del producto
                </p>
                <h2
                  id="product-detail-title"
                  className="mt-1 text-xl font-semibold text-[#29465B]"
                >
                  {viewingProduct.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setViewingProduct(null)}
                className="rounded-lg p-2 text-[#68747A] hover:bg-[#E9EEF0]"
                aria-label="Cerrar detalle"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-4 px-6 py-5">
              <div className="flex items-center gap-2 text-sm text-[#68747A]">
                <Tag size={16} />
                {viewingProduct.category}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#E1E5E5] bg-white p-4">
                  <p className="text-xs text-[#929DA5]">SKU</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#29465B]">
                    {viewingProduct.sku}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E1E5E5] bg-white p-4">
                  <p className="text-xs text-[#929DA5]">Estado</p>
                  <p className="mt-1 text-sm font-semibold text-[#29465B]">
                    {statusLabels[viewingProduct.status]}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E1E5E5] bg-white p-4">
                  <p className="text-xs text-[#929DA5]">Precio de venta</p>
                  <p className="mt-1 text-sm font-semibold text-[#29465B]">
                    {formatMoney(viewingProduct.price)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E1E5E5] bg-white p-4">
                  <p className="text-xs text-[#929DA5]">Costo</p>
                  <p className="mt-1 text-sm font-semibold text-[#29465B]">
                    {viewingProduct.cost !== undefined
                      ? formatMoney(viewingProduct.cost)
                      : 'No definido'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#929DA5]">
                  Descripción
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-[#46535D]">
                  {viewingProduct.description || 'Sin descripción.'}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-[#E1E5E5] px-6 py-4">
              <button
                type="button"
                onClick={() => setViewingProduct(null)}
                className="rounded-lg border border-[#C5C9CC] bg-white px-4 py-2 text-sm font-medium text-[#46535D] hover:bg-[#EAEEF0]"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => openEditForm(viewingProduct)}
                className="rounded-lg bg-[#29465B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3B5A70]"
              >
                Editar producto
              </button>
            </div>
          </section>
        </div>
      )}

      {productToChangeStatus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#192D35]/45 p-4 backdrop-blur-sm">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="product-status-title"
            className="w-full max-w-md rounded-2xl border border-[#E4E8EA] bg-[#F7F5EF] p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <span className="rounded-xl bg-[#E9EEF0] p-3 text-[#3B5A70]">
                <Power size={21} />
              </span>
              <div>
                <h2
                  id="product-status-title"
                  className="font-semibold text-[#29465B]"
                >
                  {productToChangeStatus.status === PRODUCT_STATUS.ACTIVE
                    ? '¿Desactivar producto?'
                    : '¿Activar producto?'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#68747A]">
                  {productToChangeStatus.status === PRODUCT_STATUS.ACTIVE
                    ? 'El producto dejará de estar disponible para nuevas cotizaciones. Los registros existentes se conservarán.'
                    : 'El producto volverá a estar disponible para nuevas cotizaciones.'}
                </p>
                <p className="mt-2 text-sm font-semibold text-[#29465B]">
                  {productToChangeStatus.name}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setProductToChangeStatus(null)}
                disabled={statusMutation.isPending}
                className="rounded-lg border border-[#C5C9CC] bg-white px-4 py-2 text-sm font-medium text-[#46535D] hover:bg-[#EAEEF0] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() =>
                  statusMutation.mutate({
                    id: productToChangeStatus.id,
                    status:
                      productToChangeStatus.status === PRODUCT_STATUS.ACTIVE
                        ? PRODUCT_STATUS.INACTIVE
                        : PRODUCT_STATUS.ACTIVE,
                  })
                }
                disabled={statusMutation.isPending}
                className="rounded-lg bg-[#29465B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3B5A70] disabled:opacity-60"
              >
                {statusMutation.isPending ? 'Procesando...' : 'Confirmar'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export { ProductsPage }
