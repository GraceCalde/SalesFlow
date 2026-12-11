import {
  Activity,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  ChartNoAxesCombined,
  ClipboardList,
  LayoutDashboard,
  Package,
  Settings2,
  Users,
  UserCog,
  UserRoundSearch,
  type LucideIcon,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { BrandLogo } from '@/components/shared/brand-logo'
import { cn } from '@/lib/utils'

interface NavigationItem {
  label: string
  path: string
  icon: LucideIcon
}

interface NavigationGroup {
  label: string
  items: NavigationItem[]
}

const navigationGroups: NavigationGroup[] = [
  {
    label: 'GENERAL',
    items: [
      {
        label: 'Resumen',
        path: '/',
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: 'GESTIÓN COMERCIAL',
    items: [
      {
        label: 'Clientes',
        path: '/clientes',
        icon: Users,
      },
      {
        label: 'Prospectos',
        path: '/prospectos',
        icon: UserRoundSearch,
      },
      {
        label: 'Oportunidades',
        path: '/oportunidades',
        icon: BriefcaseBusiness,
      },
      {
        label: 'Actividades',
        path: '/actividades',
        icon: Activity,
      },
    ],
  },
  {
    label: 'COMERCIAL',
    items: [
      {
        label: 'Productos',
        path: '/productos',
        icon: Package,
      },
      {
        label: 'Cotizaciones',
        path: '/cotizaciones',
        icon: ClipboardList,
      },
    ],
  },
  {
    label: 'ADMINISTRACIÓN',
    items: [
      {
        label: 'Usuarios',
        path: '/usuarios',
        icon: UserCog,
      },
    ],
  },
  {
    label: 'ANÁLISIS',
    items: [
      {
        label: 'Reportes',
        path: '/reportes',
        icon: BarChart3,
      },
    ],
  },
]

export function AppSidebar() {
  return (
    <aside className="flex min-h-screen w-[260px] shrink-0 flex-col bg-[#203F5F] text-[#F7F5EF]">
      <div className="flex h-[76px] items-center border-b border-white/10 px-6">
        <BrandLogo variant="inverse" />
      </div>

      <div className="flex-1 px-4 py-7">
        <nav aria-label="Navegación principal" className="space-y-8">
          {navigationGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.16em] text-[#C1C8CC]/65">
                {group.label}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/'}
                      className={({ isActive }) =>
                        cn(
                          'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors',
                          isActive
                            ? 'bg-[#C5C9CC] text-[#203F5F] shadow-sm'
                            : 'text-white hover:bg-white/8 hover:text-white',
                        )
                      }
                    >
                      <Icon size={17} strokeWidth={1.9} />
                      <span>{item.label}</span>
                    </NavLink>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-white/10 p-4">
        <NavLink
          to="/configuracion"
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors',
              isActive
                ? 'bg-[#C5C9CC] text-[#203F5F]'
                : 'text-white hover:bg-white/8 hover:text-white',
            )
          }
        >
          <Settings2 size={17} strokeWidth={1.9} />
          <span>Configuración</span>
        </NavLink>

        <div className="mt-5 flex items-center gap-3 rounded-lg bg-white/5 p-3">
          <div className="flex size-9 items-center justify-center rounded-full bg-[#C5C9CC] text-[#203F5F]">
            <Building2 size={17} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">
              SalesFlow CRM
            </p>
            <p className="mt-0.5 text-[10px] text-[#C1C8CC]/70">
              Gestión empresarial
            </p>
          </div>

          <ChartNoAxesCombined
            size={16}
            className="ml-auto shrink-0 text-[#C5C9CC]"
          />
        </div>
      </div>
    </aside>
  )
}
