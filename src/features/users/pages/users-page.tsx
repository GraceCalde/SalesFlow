import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  CheckCircle2,
  CircleUserRound,
  Pencil,
  Plus,
  Power,
  Search,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import type { User } from '@/domain/entities/user'
import type { UserRole } from '@/domain/enums/user-role'
import { USER_ROLE } from '@/domain/enums/user-role'
import {
  createUser,
  getUsers,
  updateUser,
  updateUserStatus,
} from '@/features/users/services/user.service'
import type { UserFormValues } from '@/features/users/schemas/user.schema'
import { UserFormDialog } from '@/features/users/components/user-form-dialog'

const ROLE_LABELS: Record<UserRole, string> = {
  [USER_ROLE.ADMIN]: 'Administrador',
  [USER_ROLE.MANAGER]: 'Gerente',
  [USER_ROLE.SALES]: 'Ejecutivo de ventas',
}

const ROLE_STYLES: Record<UserRole, string> = {
  [USER_ROLE.ADMIN]: 'bg-[#E8EDF2] text-[#29465B]',
  [USER_ROLE.MANAGER]: 'bg-[#F3EDE2] text-[#927344]',
  [USER_ROLE.SALES]: 'bg-[#E9F1ED] text-[#47745D]',
}

export function UsersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [userToToggle, setUserToToggle] = useState<User | null>(null)

  const usersQuery = useQuery({
    queryKey: ['users', search],
    queryFn: () => getUsers(search),
  })

  const summaryQuery = useQuery({
    queryKey: ['users', 'summary'],
    queryFn: () => getUsers(),
  })

  const saveMutation = useMutation({
    mutationFn: async (values: UserFormValues) => {
      if (editingUser) return updateUser(editingUser.id, values)
      return createUser(values)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success(editingUser ? 'Usuario actualizado correctamente.' : 'Usuario creado correctamente.')
      closeForm()
    },
    onError: (error: Error) => toast.error(error.message || 'No se pudo guardar el usuario.'),
  })

  const statusMutation = useMutation({
    mutationFn: async (values: { id: string; isActive: boolean }) =>
      updateUserStatus(values.id, values.isActive),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success(variables.isActive ? 'Usuario activado correctamente.' : 'Usuario desactivado correctamente.')
      setUserToToggle(null)
    },
    onError: (error: Error) => toast.error(error.message || 'No se pudo cambiar el estado.'),
  })

  const users = usersQuery.data ?? []
  const allUsers = summaryQuery.data ?? []
  const activeUsers = allUsers.filter((user) => user.isActive).length
  const inactiveUsers = allUsers.length - activeUsers
  const administrators = allUsers.filter(
    (user) => user.role === USER_ROLE.ADMIN && user.isActive,
  ).length

  function closeForm() {
    setIsFormOpen(false)
    setEditingUser(null)
  }

  function openCreateForm() {
    setEditingUser(null)
    setIsFormOpen(true)
  }

  function openEditForm(user: User) {
    setEditingUser(user)
    setIsFormOpen(true)
  }

  function handleSave(values: UserFormValues) {
    saveMutation.mutate(values)
  }

  function handleToggleStatus() {
    if (!userToToggle) return
    statusMutation.mutate({
      id: userToToggle.id,
      isActive: !userToToggle.isActive,
    })
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#929DA5]">Administración</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#263331]">
            Usuarios
          </h1>
          <p className="mt-1 text-sm text-[#59636A]">
            Administra los usuarios, sus roles y el acceso al sistema.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#29465B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#203F5F]"
        >
          <Plus size={17} />
          Nuevo usuario
        </button>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total de usuarios"
          value={allUsers.length}
          icon={<Users size={20} />}
        />
        <StatCard
          label="Usuarios activos"
          value={activeUsers}
          icon={<CheckCircle2 size={20} />}
        />
        <StatCard
          label="Usuarios inactivos"
          value={inactiveUsers}
          icon={<CircleUserRound size={20} />}
        />
        <StatCard
          label="Administradores activos"
          value={administrators}
          icon={<ShieldCheck size={20} />}
        />
      </section>

      <section className="overflow-hidden rounded-xl border border-[#E4E6E3] bg-white">
        <div className="flex flex-col gap-4 border-b border-[#E8EAE8] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-[#263331]">Directorio de usuarios</h2>
            <p className="mt-1 text-sm text-[#929DA5]">
              {users.length} {users.length === 1 ? 'usuario encontrado' : 'usuarios encontrados'}
            </p>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#929DA5]"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nombre, correo o rol..."
              className="w-full rounded-lg border border-[#D9DEDF] py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-[#929DA5] focus:border-[#3B5A70] focus:ring-2 focus:ring-[#3B5A70]/10"
            />
          </div>
        </div>

        {usersQuery.isPending ? (
          <div className="p-10 text-center text-sm text-[#929DA5]">Cargando usuarios...</div>
        ) : usersQuery.isError ? (
          <div className="p-10 text-center text-sm text-red-600">
            No se pudieron cargar los usuarios.
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <UserCog size={32} className="text-[#929DA5]" />
            <p className="mt-3 font-medium text-[#354441]">No se encontraron usuarios</p>
            <p className="mt-1 text-sm text-[#929DA5]">
              Prueba con otro término de búsqueda o registra un usuario nuevo.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-[#F7F5EF] text-xs uppercase tracking-wide text-[#59636A]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Usuario</th>
                  <th className="px-5 py-3.5 font-semibold">Rol</th>
                  <th className="px-5 py-3.5 font-semibold">Estado</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAE8]">
                {users.map((user) => (
                  <tr key={user.id} className="transition hover:bg-[#FAFAF8]">
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#263331]">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="mt-0.5 text-xs text-[#929DA5]">{user.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${ROLE_STYLES[user.role]}`}>
                        {ROLE_LABELS[user.role]}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${user.isActive ? 'text-[#47745D]' : 'text-[#929DA5]'}`}>
                        <span className={`size-1.5 rounded-full ${user.isActive ? 'bg-[#5C9877]' : 'bg-[#929DA5]'}`} />
                        {user.isActive ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(user)}
                          title="Editar usuario"
                          aria-label={`Editar a ${user.firstName} ${user.lastName}`}
                          className="rounded-lg border border-[#D9DEDF] p-2 text-[#59636A] transition hover:border-[#3B5A70] hover:text-[#29465B]"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setUserToToggle(user)}
                          title={user.isActive ? 'Desactivar usuario' : 'Activar usuario'}
                          aria-label={`${user.isActive ? 'Desactivar' : 'Activar'} a ${user.firstName} ${user.lastName}`}
                          className={`rounded-lg border p-2 transition ${user.isActive ? 'border-[#E8D6D3] text-[#A45D54] hover:bg-[#FBF2F0]' : 'border-[#D4E5DA] text-[#47745D] hover:bg-[#F0F7F2]'}`}
                        >
                          <Power size={16} />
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
        <UserFormDialog
          key={editingUser?.id ?? 'new-user'}
          title={editingUser ? 'Editar usuario' : 'Registrar usuario'}
          submitLabel={editingUser ? 'Guardar cambios' : 'Crear usuario'}
          initialValues={
            editingUser
              ? {
                  firstName: editingUser.firstName,
                  lastName: editingUser.lastName,
                  email: editingUser.email,
                  role: editingUser.role,
                }
              : undefined
          }
          onSubmit={handleSave}
          onCancel={closeForm}
          isSubmitting={saveMutation.isPending}
        />
      )}

      {userToToggle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B38]/50 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-[#263331]">
                  {userToToggle.isActive ? 'Desactivar usuario' : 'Activar usuario'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#59636A]">
                  {userToToggle.isActive
                    ? `¿Deseas desactivar a ${userToToggle.firstName} ${userToToggle.lastName}?`
                    : `¿Deseas activar a ${userToToggle.firstName} ${userToToggle.lastName}?`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUserToToggle(null)}
                disabled={statusMutation.isPending}
                aria-label="Cerrar confirmación"
                className="rounded-lg p-1.5 text-[#929DA5] hover:bg-[#F1F2F1]"
              >
                <X size={18} />
              </button>
            </div>
            <p className="mt-2 text-xs text-[#929DA5]">
              El cambio se guardará en el almacenamiento local del navegador.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setUserToToggle(null)}
                disabled={statusMutation.isPending}
                className="rounded-lg border border-[#D9DEDF] px-4 py-2.5 text-sm font-medium text-[#59636A] hover:bg-[#F7F5EF]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleToggleStatus}
                disabled={statusMutation.isPending}
                className="rounded-lg bg-[#29465B] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#203F5F] disabled:opacity-60"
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

function StatCard({
  label,
  value,
  icon,
}: {
  label: string
  value: number
  icon: React.ReactNode
}) {
  return (
    <article className="rounded-xl border border-[#E4E6E3] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#59636A]">{label}</p>
        <span className="rounded-lg bg-[#F1F3F3] p-2 text-[#3B5A70]">{icon}</span>
      </div>
      <p className="mt-3 text-2xl font-semibold tabular-nums text-[#263331]">{value}</p>
    </article>
  )
}
