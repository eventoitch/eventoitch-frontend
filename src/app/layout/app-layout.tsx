import { Outlet, useMatches } from 'react-router'
import { useSesion } from '@/features/auth'
import { Campana } from '@/features/notificaciones'
import { moduloPorId } from '../modulos/modulos'
import { AvisoDeEspera } from '@/shared/components/aviso-de-espera'
import { ModeToggle } from '@/shared/components/mode-toggle'
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from '@/shared/ui/breadcrumb'
import { Separator } from '@/shared/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/shared/ui/sidebar'
import { AppSidebar } from './app-sidebar'
import { BarraInferior } from './barra-inferior'

/** Dato que cada ruta privada declara en `handle` para el breadcrumb. */
export interface HandleRuta {
  titulo: string
}

/** SidebarProvider guarda el estado en esta cookie pero no la lee: sin esto el menu se reabre. */
const menuAbierto = () => !document.cookie.includes('sidebar_state=false')

/**
 * Pagina del bloque sidebar-07 como layout de las rutas privadas: menu lateral, encabezado con
 * el boton del menu, el titulo de la ruta y el selector de tema, y la pagina en el Outlet.
 */
export function AppLayout() {
  return (
    <SidebarProvider defaultOpen={menuAbierto()}>
      <AppSidebar />
      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/85 pr-4 backdrop-blur">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-vertical:h-4 data-vertical:self-auto"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbPage>{useTituloRuta()}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <CampanaDeSesion />
            <ModeToggle />
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pb-24 md:pb-4">
          <Outlet />
        </div>
        <BarraInferior />
        <AvisoDeEspera />
      </SidebarInset>
    </SidebarProvider>
  )
}

function CampanaDeSesion() {
  const sesion = useSesion()
  return (
    sesion && <Campana usuarioId={sesion.usuarioId} ruta={moduloPorId('notificaciones').ruta} />
  )
}

function useTituloRuta() {
  const conTitulo = useMatches().filter((match) => (match.handle as HandleRuta | undefined)?.titulo)
  return (conTitulo.at(-1)?.handle as HandleRuta | undefined)?.titulo
}
