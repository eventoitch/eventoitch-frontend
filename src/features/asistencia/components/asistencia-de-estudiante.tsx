import { UserCheckIcon } from 'lucide-react'
import { fechaCompleta } from '@/features/eventos'
import { EstadoError } from '@/shared/components/estado-error'
import { Badge } from '@/shared/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/shared/ui/empty'
import { Skeleton } from '@/shared/ui/skeleton'
import { useAsistenciaDeEstudiante } from '../queries/useAsistencia'
import { BarraAvance } from './avance'

const SITUACION = {
  PRESENTE: { nombre: 'Presente', variante: 'default' },
  FALTA: { nombre: 'Falta', variante: 'destructive' },
  PENDIENTE: { nombre: 'Pendiente', variante: 'outline' },
} as const

/** Asistencia de un estudiante en cada evento en el que esta inscrito. */
export function AsistenciaDeEstudiante({ estudianteId }: { estudianteId: number }) {
  const consulta = useAsistenciaDeEstudiante(estudianteId)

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
