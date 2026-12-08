import { TicketIcon } from 'lucide-react'
import { Link } from 'react-router'
import { useSesion } from '@/features/auth'
import { hoyLocal, useEventos } from '@/features/eventos'
import { clasificarInscripciones, useMisInscripciones } from '@/features/inscripciones'
import { EstadoError } from '@/shared/components/estado-error'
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
import { Skeleton } from '@/shared/ui/skeleton'
import { PaseQr } from '../components/pase-qr'

/**
 * Escenario 5: el estudiante genera y muestra el codigo QR de cada evento proximo en el que tiene
 * lugar confirmado (INSCRITO). Lista de espera y pendientes no tienen codigo: ms-qr los rechaza.
 */
export function MiCodigoQrPage() {
  const sesion = useSesion()
  const inscripciones = useMisInscripciones(sesion?.usuarioId)
  const eventos = useEventos()

  const error = inscripciones.error ?? eventos.error
  if (error) {
    return (
      <EstadoError
        error={error}
        alReintentar={() => {
          inscripciones.refetch()
          eventos.refetch()
        }}
      />
    )
  }
  if (!inscripciones.data || !eventos.data) return <Cargando />

  const confirmadas = clasificarInscripciones(
    inscripciones.data,
    eventos.data,
    hoyLocal(),
  ).proximas.filter((fila) => fila.inscripcion.estado === 'INSCRITO')
  if (confirmadas.length === 0) return <SinPases />

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-sm text-muted-foreground">
        Muestra el código en la entrada del evento. Sirve una sola vez y vence al terminar la fecha
        del evento.
      </p>
      <ul className="flex flex-col items-center gap-4">
        {confirmadas.map((fila) => (
          <li key={fila.inscripcion.id} className="w-full max-w-xs md:max-w-2xl">
            <PaseQr fila={fila} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function SinPases() {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <TicketIcon />
        </EmptyMedia>
        <EmptyTitle>Aún no tienes un lugar confirmado en un evento próximo</EmptyTitle>
        <EmptyDescription>
          El código QR se genera cuando tu inscripción queda confirmada. Las de lista de espera o
          pendientes de autorización todavía no tienen código.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild>
          <Link to={RUTAS_APP.catalogo}>Explorar eventos</Link>
        </Button>
      </EmptyContent>
    </Empty>
  )
}

function Cargando() {
  return (
    <div className="flex flex-col items-center gap-4" aria-busy="true">
      {Array.from({ length: 2 }, (_, i) => (
        <Skeleton key={i} className="h-96 w-full max-w-xs rounded-2xl md:h-80 md:max-w-2xl" />
      ))}
    </div>
  )
}
