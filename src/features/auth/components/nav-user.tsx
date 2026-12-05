import { ChevronsUpDownIcon, LogOutIcon } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/shared/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/shared/ui/sidebar'
import { useSesion } from '../hooks/useSesion'
import { tituloRol } from '../lib/nombreRol'
import { useCerrarSesion } from '../queries/useSesionMutations'
import type { Sesion } from '../types/sesion'

/**
 * NavUser del bloque sidebar-07 con la sesion real: rol y correo del token, y cerrar sesion.
 * El token no trae nombre ni foto, por eso el avatar muestra las iniciales del correo.
 * Al cerrar, el token se borra y RutaPrivada manda al login.
 */
export function NavUser() {
  const sesion = useSesion()
  const { isMobile } = useSidebar()
  const cerrarSesion = useCerrarSesion()
  if (!sesion) {
    return null
  }
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Cuenta sesion={sesion} />
              <ChevronsUpDownIcon className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-fit"
            side={isMobile ? 'bottom' : 'right'}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Cuenta sesion={sesion} />
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              disabled={cerrarSesion.isPending}
              onSelect={() => cerrarSesion.mutate()}
            >
              <LogOutIcon />
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

function Cuenta({ sesion }: { sesion: Sesion }) {
  return (
    <>
      <Avatar className="h-8 w-8 rounded-lg">
        <AvatarFallback className="rounded-lg">
          {sesion.email.slice(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium">{tituloRol(sesion.rol)}</span>
        <span className="truncate text-xs">{sesion.email}</span>
      </div>
    </>
  )
}
