import { CalendarDays } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { MODULOS } from '../app/modulos'
import { MODO_LECTURA } from '../dev/lectura'
import { TokenLectura } from '../dev/TokenLectura'

/** Barra lateral con los modulos del front. Sin login: la sesion llegara en otra rama. */
export function Layout() {
  const { pathname } = useLocation()
  const titulo = MODULOS.find((m) => m.ruta === pathname)?.nombre ?? ''
  const pendiente = (ruta: string) => MODULOS.find((m) => m.ruta === ruta)?.pendiente

  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <SidebarHeader>
            <div className="flex items-center gap-2 px-2 py-1.5">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <CalendarDays className="size-4" aria-hidden />
              </div>
              <div className="leading-tight group-data-[collapsible=icon]:hidden">
                <p className="text-sm font-semibold">EventoITCH</p>
                <p className="text-xs text-muted-foreground">Gestión de eventos</p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Menú</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {MODULOS.map(({ ruta, nombre, icono: Icono }) => (
                    <SidebarMenuItem key={ruta}>
                      <SidebarMenuButton
                        tooltip={nombre}
                        isActive={pathname === ruta}
                        render={<NavLink to={ruta} end={ruta === '/'} />}
                      >
                        <Icono />
                        <span>{nombre}</span>
                        {pendiente(ruta) && (
                          <span
                            className="ml-auto size-2 rounded-full bg-amber-500"
                            aria-label="pendiente"
                          />
                        )}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter>
            <div className="flex flex-col gap-2 px-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
              {MODO_LECTURA ? (
                <>
                  <TokenLectura />
                  <p>Producción · solo lectura (GET)</p>
                </>
              ) : (
                <p>Sin login: los datos requieren la sesión que se agregará en otra rama.</p>
              )}
            </div>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset>
          <header className="flex h-14 items-center gap-2 border-b px-4">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-5" />
            <span className="text-sm text-muted-foreground">{titulo}</span>
          </header>
          <main className="flex-1 p-6">
            <Outlet />
          </main>
        </SidebarInset>
        <Toaster richColors position="top-right" />
      </SidebarProvider>
    </TooltipProvider>
  )
}
