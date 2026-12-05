import { IdCardIcon } from 'lucide-react'
import { Link } from 'react-router'
import { NavUser } from '@/features/auth'
import { NavMain } from '@/shared/components/nav-main'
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
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="EventoITCH">
              <Link to="/">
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
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
