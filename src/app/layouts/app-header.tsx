import { useState } from 'react'
import { LayoutDashboard, Menu, Sparkles, X } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'

interface PageMetadata {
  title: string
  description: string
}

const pageMetadata: Record<string, PageMetadata> = {
  '/': {
    title: 'Resumen',
    description: 'Una visión general de tu actividad comercial.',
  },
  '/clientes': {
    title: 'Clientes',
    description: 'Administra las relaciones con tus clientes.',
  },
  '/prospectos': {
    title: 'Prospectos',
    description: 'Organiza y da seguimiento a nuevos contactos.',
  },
  '/oportunidades': {
    title: 'Oportunidades',
    description: 'Gestiona tu pipeline de ventas.',
  },
  '/actividades': {
    title: 'Actividades',
    description: 'Planifica y supervisa las tareas comerciales.',
  },
  '/productos': {
    title: 'Productos',
    description: 'Administra tu catálogo de productos y servicios.',
  },
  '/cotizaciones': {
    title: 'Cotizaciones',
    description: 'Prepara y gestiona propuestas comerciales.',
  },
  '/reportes': {
    title: 'Reportes',
    description: 'Analiza el rendimiento de tu negocio.',
  },
  '/usuarios': {
    title: 'Usuarios',
    description: 'Administra los usuarios y sus permisos.',
  },
  '/configuracion': {
    title: 'Configuración',
    description: 'Administra las preferencias de SalesFlow.',
  },
}

const mobileNavigation = [
  { label: 'Resumen', path: '/' },
  { label: 'Clientes', path: '/clientes' },
  { label: 'Prospectos', path: '/prospectos' },
  { label: 'Oportunidades', path: '/oportunidades' },
  { label: 'Actividades', path: '/actividades' },
  { label: 'Productos', path: '/productos' },
  { label: 'Cotizaciones', path: '/cotizaciones' },
  { label: 'Usuarios', path: '/usuarios' },
  { label: 'Reportes', path: '/reportes' },
  { label: 'Configuración', path: '/configuracion' },
]

export function AppHeader() {
  const { pathname } = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const page =
    pageMetadata[pathname] ??
    Object.entries(pageMetadata).find(
      ([path]) => path !== '/' && pathname.startsWith(`${path}/`),
    )?.[1] ?? {
      title: 'SalesFlow',
      description: 'Gestión comercial en un solo lugar.',
    }

  return (
    <header className="relative z-20 flex min-h-[76px] items-center justify-between gap-4 border-b border-[#E5E2D9] bg-white px-4 sm:px-8">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setIsMenuOpen((current) => !current)}
          aria-label={isMenuOpen ? 'Cerrar navegación' : 'Abrir navegación'}
          aria-expanded={isMenuOpen}
          className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E2D9] text-[#29465B] transition hover:bg-[#F7F5EF] lg:hidden"
        >
          {isMenuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>

        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#EAEEF0] text-[#29465B]">
          <LayoutDashboard size={18} strokeWidth={1.8} />
        </div>

        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold tracking-tight text-[#29465B]">
            {page.title}
          </h1>
          <p className="mt-0.5 truncate text-xs text-[#777C78]">
            {page.description}
          </p>
        </div>
      </div>

      <div className="hidden shrink-0 items-center gap-2 rounded-full border border-[#E5E2D9] bg-[#F7F5EF] px-3 py-2 sm:flex">
        <Sparkles size={14} className="text-[#929DA5]" />
        <span className="text-[11px] font-medium text-[#59636A]">
          Espacio de trabajo
        </span>
      </div>

      {isMenuOpen && (
        <nav
          aria-label="Navegación móvil"
          className="absolute left-0 right-0 top-full max-h-[calc(100vh-76px)] overflow-y-auto border-b border-[#E5E2D9] bg-white p-3 shadow-lg lg:hidden"
        >
          <div className="grid grid-cols-2 gap-1">
            {mobileNavigation.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#E8EDF2] text-[#29465B]'
                      : 'text-[#59636A] hover:bg-[#F7F5EF]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
