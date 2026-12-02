import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CalendarDays, ClipboardCheck, FlaskConical, LogOut, Ticket } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'
import { cerrarSesion } from '../features/sesion/api'
import { tokenStore } from '../auth/tokenStore'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { MODO_LECTURA } from '../dev/lectura'
import { TokenLectura } from '../dev/TokenLectura'
import { EstadoError } from './Estados'

const ENLACES = [
  { ruta: '/eventos', texto: 'Eventos', icono: Ticket },
  { ruta: '/agenda', texto: 'Agenda', icono: CalendarDays },
  { ruta: '/asistencia', texto: 'Asistencia', icono: ClipboardCheck },
  ...(MODO_LECTURA ? [{ ruta: '/pruebas', texto: 'Pruebas API', icono: FlaskConical }] : []),
]

export function Layout() {
  const queryClient = useQueryClient()
  const salir = useMutation({
    mutationFn: cerrarSesion,
    onSuccess: () => {
      tokenStore.set(null)
      queryClient.clear()
    },
  })

  return (
    <div className="min-h-screen bg-muted/30 text-foreground">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <nav
          aria-label="Principal"
          className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3"
        >
          <span className="mr-4 text-lg font-bold tracking-tight">EventoITCH</span>
          {ENLACES.map(({ ruta, texto, icono: Icono }) => (
            <NavLink
              key={ruta}
              to={ruta}
              className={({ isActive }) =>
                cn(
                  'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                )
              }
            >
              <Icono className="size-4" aria-hidden />
              {texto}
            </NavLink>
          ))}
          <Separator orientation="vertical" className="mx-2 hidden h-6 sm:block" />
          {MODO_LECTURA ? (
            <>
              <TokenLectura />
              <span className="rounded-md bg-muted px-3 py-1.5 text-sm font-medium">
                Producción · solo lectura (GET)
              </span>
            </>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="ml-auto"
              disabled={salir.isPending}
              onClick={() => salir.mutate()}
            >
              <LogOut className="size-4" aria-hidden />
              Cerrar sesión
            </Button>
          )}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        {salir.isError && <EstadoError error={salir.error} />}
        <Outlet />
      </main>
    </div>
  )
}
