import { ConstructionIcon, LockIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { tituloRol, useSesion } from '@/features/auth'
import { RUTAS_APP } from '@/shared/config/rutas'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/ui/empty'
import { esDeSuRol, rolesLegibles, type Modulo } from './modulos'

interface PantallaModuloProps {
  modulo: Modulo
  /** La pantalla del modulo; sin ella (o con `pendiente`) se muestra "En construccion". */
  children?: ReactNode
}

/**
 * Pagina de un modulo del panel: titulo, descripcion y la pantalla (o "En construccion"). Si el
 * modulo es de otro rol se abre igual, con un aviso: quien valida cada accion es el backend.
 */
export function PantallaModulo({ modulo, children }: PantallaModuloProps) {
  const sesion = useSesion()
  const deOtroRol = sesion !== null && !esDeSuRol(sesion.rol, modulo)

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 py-2 duration-300 animate-in fade-in-0 slide-in-from-bottom-2">
      <header className="flex items-center gap-4 rounded-2xl border bg-linear-to-r from-accent to-card p-5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
          <modulo.icono className="size-6" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h1 className="text-2xl font-semibold tracking-tight">{modulo.titulo}</h1>
          <p className="text-muted-foreground">{modulo.descripcion}</p>
        </div>
      </header>
      {deOtroRol && (
        <Alert>
          <LockIcon />
          <AlertDescription>
            Este módulo es para {rolesLegibles(modulo.roles)}. Tu cuenta es de{' '}
            {tituloRol(sesion.rol)}: puedes verlo, pero el servidor rechazará las acciones que no te
            corresponden.
          </AlertDescription>
        </Alert>
      )}
      {modulo.pendiente || !children ? (
        <Aviso
          icono={<ConstructionIcon />}
          titulo="Muy pronto"
          detalle={modulo.pendiente ?? 'Esta pantalla estará disponible pronto.'}
        />
      ) : (
        children
      )}
    </div>
  )
}

interface AvisoProps {
  icono: ReactNode
  titulo: string
  detalle: string
}

function Aviso({ icono, titulo, detalle }: AvisoProps) {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">{icono}</EmptyMedia>
        <EmptyTitle>{titulo}</EmptyTitle>
        <EmptyDescription>{detalle}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" asChild>
          <Link to={RUTAS_APP.panel}>Ir al inicio</Link>
        </Button>
      </EmptyContent>
    </Empty>
  )
}
