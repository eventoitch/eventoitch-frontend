import { CompassIcon } from 'lucide-react'
import { Link } from 'react-router'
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

/** Direccion que no existe o error al pintar una pagina. */
export function PaginaError() {
  return (
    <Empty className="min-h-svh">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CompassIcon />
        </EmptyMedia>
        <EmptyTitle>No pudimos mostrar esta página</EmptyTitle>
        <EmptyDescription>
          Puede que la dirección no exista o que algo haya fallado.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild>
          <Link to={RUTAS_APP.catalogo}>Ver eventos</Link>
        </Button>
      </EmptyContent>
    </Empty>
  )
}
