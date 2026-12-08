import { ChevronRightIcon, LockIcon, type LucideIcon } from 'lucide-react'
import { NavLink, useLocation } from 'react-router'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/shared/ui/collapsible'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/shared/ui/sidebar'

export interface EntradaNav {
  titulo: string
  ruta: string
  icono: LucideIcon
  /** Con subentradas, la entrada se vuelve un grupo que se despliega (patron de sidebar-07). */
  subentradas?: { titulo: string; ruta: string }[]
  /** Se muestra con candado: es de otro rol. Se abre igual; su pagina avisa para quien es. */
  deOtroRol?: boolean
  /** Texto del tooltip, por ejemplo para quien es una entrada de otro rol. */
  ayuda?: string
}

/**
 * NavMain del bloque sidebar-07 con enlaces de React Router. Marca como activa la entrada de la
 * ruta actual y abre el grupo que la contiene. Las entradas de otro rol llevan candado y siguen siendo
 * enlaces: su pagina avisa para quien es el modulo.
 */
export function NavMain({ etiqueta, entradas }: { etiqueta: string; entradas: EntradaNav[] }) {
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()
  return (
    <SidebarGroup>
      {/* Contraido queda invisible sobre el icono anterior: no debe atrapar sus clics. */}
      <SidebarGroupLabel className="text-[0.7rem] tracking-wider uppercase group-data-[collapsible=icon]:pointer-events-none">
        {etiqueta}
      </SidebarGroupLabel>
      <SidebarMenu>
        {entradas.map((entrada) =>
          entrada.subentradas ? (
            <Grupo key={entrada.ruta} entrada={entrada} pathname={pathname} />
          ) : (
            <SidebarMenuItem key={entrada.ruta}>
              <SidebarMenuButton
                asChild
                isActive={pathname === entrada.ruta}
                tooltip={entrada.ayuda ?? entrada.titulo}
                data-deOtroRol={entrada.deOtroRol}
                className="h-9 transition-colors data-active:bg-sidebar-primary data-active:text-sidebar-primary-foreground data-active:shadow-sm data-[deOtroRol=true]:opacity-60"
              >
                <NavLink to={entrada.ruta} end onClick={() => setOpenMobile(false)}>
                  <entrada.icono />
                  <span>{entrada.titulo}</span>
                  {entrada.deOtroRol && (
                    <>
                      <LockIcon className="ml-auto size-3.5 opacity-70" aria-hidden />
                      <span className="sr-only">, de otro rol</span>
                    </>
                  )}
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ),
        )}
      </SidebarMenu>
    </SidebarGroup>
  )
}

function Grupo({ entrada, pathname }: { entrada: EntradaNav; pathname: string }) {
  const { setOpenMobile } = useSidebar()
  const subentradas = entrada.subentradas ?? []
  return (
    <Collapsible
      asChild
      defaultOpen={subentradas.some((sub) => sub.ruta === pathname)}
      className="group/collapsible"
    >
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton tooltip={entrada.titulo}>
            <entrada.icono />
            <span>{entrada.titulo}</span>
            <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub>
            {subentradas.map((sub) => (
              <SidebarMenuSubItem key={sub.ruta}>
                <SidebarMenuSubButton asChild isActive={pathname === sub.ruta}>
                  <NavLink to={sub.ruta} end onClick={() => setOpenMobile(false)}>
                    <span>{sub.titulo}</span>
                  </NavLink>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  )
}
