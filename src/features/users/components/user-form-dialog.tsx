import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { X } from 'lucide-react'
import { USER_ROLE } from '@/domain/enums/user-role'
import {
  userSchema,
  type UserFormValues,
} from '@/features/users/schemas/user.schema'

interface UserFormDialogProps {
  onSubmit: (values: UserFormValues) => void | Promise<void>
  onCancel: () => void
  isSubmitting?: boolean
  initialValues?: UserFormValues
  title: string
  submitLabel: string
}

const inputClassName =
  'mt-1.5 w-full rounded-lg border border-[#D9DEDF] bg-white px-3.5 py-2.5 text-sm text-[#263331] outline-none transition placeholder:text-[#929DA5] focus:border-[#3B5A70] focus:ring-2 focus:ring-[#3B5A70]/10 disabled:cursor-not-allowed disabled:bg-[#F1F2F1]'

const labelClassName = 'text-sm font-medium text-[#354441]'

export function UserFormDialog({
  onSubmit,
  onCancel,
  isSubmitting = false,
  initialValues,
  title,
  submitLabel,
}: UserFormDialogProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: initialValues ?? {
      firstName: '',
      lastName: '',
      email: '',
      role: USER_ROLE.SALES,
    },
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B38]/50 p-4 backdrop-blur-sm">
      <section
        aria-labelledby="user-dialog-title"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
        role="dialog"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 id="user-dialog-title" className="text-xl font-semibold text-[#263331]">
              {title}
            </h2>
            <p className="mt-1 text-sm text-[#929DA5]">
              Completa la información del usuario.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            aria-label="Cerrar formulario"
            className="rounded-lg p-2 text-[#59636A] transition hover:bg-[#F1F2F1]"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="firstName" className={labelClassName}>Nombre</label>
              <input
                id="firstName"
                {...register('firstName')}
                placeholder="Nombre"
                disabled={isSubmitting}
                className={inputClassName}
              />
              {errors.firstName && (
                <p className="mt-1 text-xs text-red-600">{errors.firstName.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="lastName" className={labelClassName}>Apellido</label>
              <input
                id="lastName"
                {...register('lastName')}
                placeholder="Apellido"
                disabled={isSubmitting}
                className={inputClassName}
              />
              {errors.lastName && (
                <p className="mt-1 text-xs text-red-600">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="email" className={labelClassName}>Correo electrónico</label>
            <input
              id="email"
              type="email"
              {...register('email')}
              placeholder="usuario@empresa.com"
              disabled={isSubmitting}
              className={inputClassName}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="role" className={labelClassName}>Rol del usuario</label>
            <select
              id="role"
              {...register('role')}
              disabled={isSubmitting}
              className={inputClassName}
            >
              <option value={USER_ROLE.ADMIN}>Administrador</option>
              <option value={USER_ROLE.MANAGER}>Gerente</option>
              <option value={USER_ROLE.SALES}>Ejecutivo de ventas</option>
            </select>
            {errors.role && (
              <p className="mt-1 text-xs text-red-600">{errors.role.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-[#E8EAE8] pt-5">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="rounded-lg border border-[#D9DEDF] px-4 py-2.5 text-sm font-medium text-[#59636A] transition hover:bg-[#F7F5EF]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-[#29465B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#203F5F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Guardando...' : submitLabel}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
