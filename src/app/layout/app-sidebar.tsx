import { UserIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { NavUser, tituloRol, useSesion } from '@/features/auth'
import { PerfilDialog, useCuentaActual } from '@/features/usuarios'
import { Logo } from '@/shared/components/logo'
import { NavMain } from '@/shared/components/nav-main'
import { RUTAS_APP } from '@/shared/config/rutas'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/shared/ui/sidebar'
import { entradasDelMenu } from '../modulos/modulos'
import { EstadoServicios } from './estado-servicios'

/**
 * AppSidebar del bloque sidebar-07: se colapsa a iconos. En el encabezado va la app en lugar del
 * selector de equipos del bloque, porque EventoITCH no tiene equipos.
 */
export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const sesion = useSesion()
  const cuenta = useCuentaActual()
  const [perfilAbierto, setPerfilAbierto] = useState(false)
  const acciones = [
    { titulo: 'Mi perfil', icono: UserIcon, alElegir: () => setPerfilAbierto(true) },
  ]
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="EventoITCH">
              <Link to={RUTAS_APP.catalogo}>
                <Logo className="size-8 shrink-0" />
                <span className="grid leading-tight">
                  <span className="truncate font-semibold">EventoITCH</span>
                  {sesion && (
                    <span className="truncate text-xs opacity-70">{tituloRol(sesion.rol)}</span>
                  )}
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {sesion &&
          entradasDelMenu(sesion.rol).map(({ grupo, entradas }) => (
            <NavMain key={grupo} etiqueta={grupo} entradas={entradas} />
          ))}
      </SidebarContent>
      <SidebarFooter>
        <EstadoServicios />
        <NavUser acciones={acciones} {...cuenta} />
        <PerfilDialog open={perfilAbierto} onOpenChange={setPerfilAbierto} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
