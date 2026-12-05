import { IdCardIcon, UserIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { NavUser } from '@/features/auth'
import { PerfilDialog, useCuentaActual } from '@/features/usuarios'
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
import { NAVEGACION } from './navegacion'

/**
 * AppSidebar del bloque sidebar-07: se colapsa a iconos. En el encabezado va la app en lugar del
 * selector de equipos del bloque, porque EventoITCH no tiene equipos.
 */
export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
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
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <IdCardIcon className="size-4" />
                </div>
                <span className="truncate font-medium">EventoITCH</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain etiqueta="Menú" entradas={NAVEGACION} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser acciones={acciones} {...cuenta} />
        <PerfilDialog open={perfilAbierto} onOpenChange={setPerfilAbierto} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
