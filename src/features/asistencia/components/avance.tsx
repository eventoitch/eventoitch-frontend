import { Badge } from '@/shared/ui/badge'
import { Progress } from '@/shared/ui/progress'
import type { Avance } from '../types/asistencia'

/** Avance hacia la constancia: dias asistidos, porcentaje y si ya cumple el minimo. */
export function BarraAvance({ avance, nombre }: { avance: Avance; nombre: string }) {
  return (
    <div className="flex min-w-40 flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {avance.diasAsistidos} de {avance.diasDelEvento} días · {Math.round(avance.porcentaje)}%
        </span>
        <Badge variant={avance.cumple ? 'default' : 'secondary'}>
          {avance.cumple ? 'Cumple' : avance.definitivo ? 'No cumple' : 'En curso'}
        </Badge>
      </div>
      <Progress value={avance.porcentaje} aria-label={`Avance de ${nombre}`} />
    </div>
  )
}
