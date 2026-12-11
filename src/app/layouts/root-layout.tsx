import { Outlet } from 'react-router-dom'
import { AppHeader } from '@/app/layouts/app-header'
import { AppSidebar } from '@/app/layouts/app-sidebar'

export function RootLayout() {
  return (
    <div className="min-h-screen bg-[#F7F5EF]">
      <div className="flex min-h-screen">
        {/* Navegación principal */}
        <div className="hidden shrink-0 lg:block">
          <AppSidebar />
        </div>

        {/* Área de trabajo */}
        <div className="flex min-w-0 flex-1 flex-col">
          <AppHeader />

          <main className="flex-1 p-5 sm:p-7 lg:p-8">
            <div className="mx-auto w-full max-w-[1600px]">
              <Outlet />
            </div>
          </main>

          <footer className="border-t border-[#E5E2D9] bg-white px-8 py-4">
            <p className="text-center text-[11px] text-[#777C78]">
              SalesFlow CRM · Gestión comercial inteligente
            </p>
          </footer>
        </div>
      </div>
    </div>
  )
}
