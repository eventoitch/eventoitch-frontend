import { ArrowRightIcon, AwardIcon, UserCheckIcon } from 'lucide-react'
import { Link } from 'react-router'
import { useSesion } from '@/features/auth'
import { fechaCompleta } from '@/features/eventos'
import { EstadoError } from '@/shared/components/estado-error'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/shared/ui/empty'
import { Skeleton } from '@/shared/ui/skeleton'
import { useAsistenciaDeEstudiante } from '../queries/useAsistencia'
import type { Avance } from '../types/asistencia'
import { BarraAvance } from './avance'

const SITUACION = {
  PRESENTE: { nombre: 'Presente', variante: 'default' },
  FALTA: { nombre: 'Falta', variante: 'destructive' },
  PENDIENTE: { nombre: 'Pendiente', variante: 'outline' },
} as const

const RUTA_CONSTANCIAS = '/panel/constancias'

const PUNTO = { PRESENTE: 'bg-primary', FALTA: 'bg-destructive', PENDIENTE: 'bg-muted' }

function mensajeConstancia(a: Avance) {
  if (a.cumple) return 'Ya cumples la asistencia para tu constancia.'
  if (a.definitivo) return 'No se alcanzó la asistencia mínima.'
  const faltan = Math.ceil((a.porcentajeMinimo / 100) * a.diasDelEvento) - a.diasAsistidos
  return faltan === 1
    ? 'Te falta 1 día para tu constancia.'
    : `Te faltan ${faltan} días para tu constancia.`
}

/** Asistencia de un estudiante en cada evento en el que esta inscrito. */
export function AsistenciaDeEstudiante({ estudianteId }: { estudianteId: number }) {
  const consulta = useAsistenciaDeEstudiante(estudianteId)
  const propia = useSesion()?.usuarioId === estudianteId

  if (consulta.isError) {
    return <EstadoError error={consulta.error} alReintentar={() => consulta.refetch()} />
  }
  if (!consulta.data) return <Skeleton className="h-48 rounded-xl" aria-busy="true" />
  if (consulta.data.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <UserCheckIcon />
          </EmptyMedia>
          <EmptyTitle>Sin eventos inscritos</EmptyTitle>
          <EmptyDescription>La asistencia aparece al inscribirse a un evento.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {consulta.data.map((evento) => (
        <Card key={evento.inscripcionId}>
          <CardHeader>
            <CardTitle>{evento.titulo}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <BarraAvance avance={evento} nombre={evento.titulo} />
            <p className="text-sm font-medium text-primary">{mensajeConstancia(evento)}</p>
            {propia && evento.cumple && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-accent p-3">
                <p className="flex items-center gap-2 text-sm font-medium text-accent-foreground">
                  <AwardIcon className="size-5" aria-hidden />
                  {evento.definitivo
                    ? 'Tu constancia te espera.'
                    : 'Podrás obtenerla cuando termine el evento.'}
                </p>
                <Button size="sm" asChild>
                  <Link to={RUTA_CONSTANCIAS}>
                    Ir a mis constancias
                    <ArrowRightIcon data-icon="inline-end" />
                  </Link>
                </Button>
              </div>
            )}
            <div className="flex flex-wrap gap-1.5" aria-hidden>
              {evento.dias.map((dia) => (
                <span key={dia.fecha} className={`size-3 rounded-full ${PUNTO[dia.situacion]}`} />
              ))}
            </div>
            <ul className="flex flex-col gap-1 text-sm">
              {evento.dias.map((dia) => (
                <li key={dia.fecha} className="flex items-center justify-between gap-3">
                  <span>{fechaCompleta(dia.fecha)}</span>
                  <Badge variant={SITUACION[dia.situacion].variante}>
                    {SITUACION[dia.situacion].nombre}
                  </Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
