import { CalendarDays, FlaskConical } from 'lucide-react'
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
import { GRUPOS, MODULOS, modulosDe } from '../app/modulos'
import { ROLES, nombreRol, type Rol } from '../roles/roles'
import { FinalizadorAutomatico } from '../features/eventos/FinalizadorAutomatico'
import { useRol } from '../roles/useRol'
import { MODO_LECTURA } from '../dev/lectura'
import { TokenLectura } from '../dev/TokenLectura'

/** Barra lateral con los modulos que el rol puede ver. El rol llega de `useRol()` (ver roles.tsx). */
export function Layout() {
  const { pathname } = useLocation()
  const { rol, setRol } = useRol()
  const visibles = modulosDe(rol)
  const titulo =
    [...MODULOS]
      .sort((a, b) => b.ruta.length - a.ruta.length)
      .find((m) => (m.ruta === '/' ? pathname === '/' : pathname.startsWith(m.ruta)))?.nombre ??
    (pathname === '/pruebas' ? 'Pruebas API' : '')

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
            {GRUPOS.map((grupo) => {
              const modulos = visibles.filter((m) => m.grupo === grupo)
              if (modulos.length === 0) return null
              return (
                <SidebarGroup key={grupo}>
                  <SidebarGroupLabel>{grupo}</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {modulos.map(({ ruta, nombre, icono: Icono, pendiente }) => (
                        <SidebarMenuItem key={ruta}>
                          <SidebarMenuButton
                            tooltip={nombre}
                            isActive={ruta === '/' ? pathname === '/' : pathname.startsWith(ruta)}
                            render={<NavLink to={ruta} end={ruta === '/'} />}
                          >
                            <Icono />
                            <span>{nombre}</span>
                            {pendiente && (
                              <span
                                className="ml-auto size-2 rounded-full bg-amber-500"
                                aria-label="pendiente"
                              />
                            )}
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                      {MODO_LECTURA && grupo === 'Administración' && rol === 'ADMINISTRADOR' && (
                        <SidebarMenuItem>
                          <SidebarMenuButton
                            tooltip="Pruebas API"
                            isActive={pathname === '/pruebas'}
                            render={<NavLink to="/pruebas" />}
                          >
                            <FlaskConical />
                            <span>Pruebas API</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              )
            })}
          </SidebarContent>

          <SidebarFooter>
            <div className="flex flex-col gap-2 px-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
              <label className="flex flex-col gap-1">
                Ver como (propuesta)
                <select
                  className="h-8 rounded-md border bg-background px-2 text-sm text-foreground"
                  value={rol}
                  onChange={(e) => setRol(e.target.value as Rol)}
                >
                  {ROLES.map((r) => (
                    <option key={r.valor} value={r.valor}>
                      {r.nombre}
                    </option>
                  ))}
                </select>
              </label>
              {MODO_LECTURA ? (
                <>
                  <TokenLectura />
                  <p>Producción · solo lectura (GET)</p>
                </>
              ) : (
                <p>El rol real vendrá de la sesión (otra rama).</p>
              )}
            </div>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset>
          <header className="flex h-14 items-center gap-2 border-b px-4">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-5 data-vertical:self-center" />
            <span className="text-sm text-muted-foreground">{titulo}</span>
            <span className="ml-auto rounded-md bg-muted px-2 py-1 text-xs font-medium">
              {nombreRol(rol)}
            </span>
          </header>
          <main className="flex-1 p-6">
            <Outlet />
          </main>
        </SidebarInset>
        <FinalizadorAutomatico />
        <Toaster richColors position="top-right" />
      </SidebarProvider>
    </TooltipProvider>
  )
}
