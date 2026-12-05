import { IdCardIcon } from 'lucide-react'
import { Link, Outlet } from 'react-router'
import { RUTAS_AUTH, useSesion } from '@/features/auth'
import { RUTAS_APP } from '@/shared/config/rutas'
import { ModeToggle } from '@/shared/components/mode-toggle'
import { Button } from '@/shared/ui/button'

/**
 * Layout de las paginas publicas (el catalogo en "/"). Sin sesion ofrece iniciar sesion y crear
 * cuenta; con sesion, el acceso al panel.
 */
export function PublicLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-2 px-4 sm:gap-3 sm:px-6">
          <Link
            to={RUTAS_APP.catalogo}
            aria-label="EventoITCH, catálogo de eventos"
            className="mr-auto flex items-center gap-2 font-medium"
          >
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <IdCardIcon className="size-4" aria-hidden />
            </span>
            <span className="hidden sm:inline">EventoITCH</span>
          </Link>
          <ModeToggle />
          <AccionesSesion />
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}

function AccionesSesion() {
  const sesion = useSesion()
  if (sesion) {
    return (
      <Button size="sm" asChild>
        <Link to={RUTAS_APP.panel}>Ir a mi panel</Link>
      </Button>
    )
  }
  return (
    <>
      <Button variant="ghost" size="sm" asChild>
        <Link to={RUTAS_AUTH.login}>Iniciar sesión</Link>
      </Button>
      <Button size="sm" asChild>
        <Link to={RUTAS_AUTH.registro}>Crear cuenta</Link>
      </Button>
    </>
  )
}
