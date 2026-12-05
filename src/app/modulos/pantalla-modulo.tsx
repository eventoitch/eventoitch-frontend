import { ConstructionIcon, LockIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { tituloRol, useSesion } from '@/features/auth'
import { RUTAS_APP } from '@/shared/config/rutas'
import { Button } from '@/shared/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/ui/empty'
import { puedeAbrir, rolesLegibles, type Modulo } from './modulos'

interface PantallaModuloProps {
  modulo: Modulo
  /** La pantalla del modulo; sin ella (o con `pendiente`) se muestra "En construccion". */
  children?: ReactNode
}

/**
 * Pagina de un modulo del panel: titulo y descripcion, y debajo la pantalla, o por que no se ve
 * (el rol no tiene acceso, o la pantalla aun no existe). No reemplaza la validacion del backend.
 */
export function PantallaModulo({ modulo, children }: PantallaModuloProps) {
  const sesion = useSesion()
  const permitido = sesion !== null && puedeAbrir(sesion.rol, modulo)

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 py-2">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{modulo.titulo}</h1>
        <p className="text-muted-foreground">{modulo.descripcion}</p>
      </header>
      {!permitido ? (
        <Aviso
          icono={<LockIcon />}
          titulo="No tienes acceso a este módulo"
          detalle={`Este módulo es solo para ${rolesLegibles(modulo.roles)}.`}
          extra={sesion && `Tu cuenta es de ${tituloRol(sesion.rol)}.`}
        />
      ) : modulo.pendiente || !children ? (
        <Aviso
          icono={<ConstructionIcon />}
          titulo="En construcción"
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
  extra?: string | null
}

function Aviso({ icono, titulo, detalle, extra }: AvisoProps) {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">{icono}</EmptyMedia>
        <EmptyTitle>{titulo}</EmptyTitle>
        <EmptyDescription>
          {detalle}
          {extra && <span className="block">{extra}</span>}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" asChild>
          <Link to={RUTAS_APP.panel}>Ir al inicio</Link>
        </Button>
      </EmptyContent>
    </Empty>
  )
}
