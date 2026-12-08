import { ChevronsUpDownIcon, LogOutIcon, type LucideIcon } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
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
 * NavUser del bloque sidebar-07 con la sesion real: correo y rol del token, mas el nombre y la
 * fotografia que le pasa la app (el token no los trae), las acciones de la cuenta (por ejemplo abrir el perfil) y cerrar sesion.
 * Sin nombre muestra el rol, y sin fotografia, las iniciales.
 * Al cerrar, el token se borra y RutaPrivada manda al login.
 */
/** Opcion del menu de la cuenta; la app decide que hace (abrir un modal, navegar...). */
export interface AccionCuenta {
  titulo: string
  icono: LucideIcon
  alElegir: () => void
}

interface NavUserProps {
  acciones?: AccionCuenta[]
  nombre?: string
  fotografia?: string
}

export function NavUser({ acciones = [], ...perfil }: NavUserProps) {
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
              <Cuenta sesion={sesion} {...perfil} />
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
                <Cuenta sesion={sesion} {...perfil} />
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {acciones.length > 0 && (
              <>
                <DropdownMenuGroup>
                  {acciones.map((accion) => (
                    <DropdownMenuItem key={accion.titulo} onSelect={accion.alElegir}>
                      <accion.icono />
                      {accion.titulo}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
              </>
            )}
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

interface CuentaProps {
  sesion: Sesion
  nombre?: string
  fotografia?: string
}

function Cuenta({ sesion, nombre, fotografia }: CuentaProps) {
  return (
    <>
      <Avatar className="h-8 w-8 rounded-lg">
        <AvatarImage src={fotografia} alt="" className="object-cover" />
        <AvatarFallback className="rounded-lg bg-accent font-semibold text-accent-foreground">
          {iniciales(nombre ?? sesion.email)}
        </AvatarFallback>
      </Avatar>
      <div className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium">{nombre ?? tituloRol(sesion.rol)}</span>
        <span className="truncate text-xs">{sesion.email}</span>
      </div>
    </>
  )
}

/** "Ana López" -> "AL"; un correo da sus dos primeras letras. */
function iniciales(texto: string) {
  const palabras = texto.split(' ').filter(Boolean)
  const letras = palabras.length > 1 ? palabras[0][0] + palabras[1][0] : texto.slice(0, 2)
  return letras.toUpperCase()
}
