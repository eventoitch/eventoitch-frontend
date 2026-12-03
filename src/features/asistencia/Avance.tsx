import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface Props {
  diasAsistidos: number
  diasDelEvento: number
  porcentaje: number
  porcentajeMinimo: number
  cumple: boolean
  definitivo: boolean
}

/** Barra de avance con la marca del minimo requerido. */
export function BarraAvance({
  diasAsistidos,
  diasDelEvento,
  porcentaje,
  porcentajeMinimo,
  cumple,
}: Props) {
  return (
    <div className="grid min-w-40 gap-1.5 text-left">
      <p className="text-sm">
        <span className="font-medium">{porcentaje}%</span>{' '}
        <span className="text-muted-foreground">
          · {diasAsistidos} de {diasDelEvento} días
        </span>
      </p>
      <div className="relative h-1.5 rounded-full bg-muted" aria-hidden>
        <div
          className={cn('h-full rounded-full', cumple ? 'bg-green-600' : 'bg-amber-500')}
          style={{ width: `${Math.min(porcentaje, 100)}%` }}
        />
        <span
          className="absolute -top-0.5 h-2.5 w-px bg-foreground/50"
          style={{ left: `${Math.min(porcentajeMinimo, 100)}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground">Mínimo {porcentajeMinimo}%</p>
    </div>
  )
}

/** "(parcial)" mientras el evento no termina y el resultado todavia puede cambiar. */
export function Cumplimiento({ cumple, definitivo }: Pick<Props, 'cumple' | 'definitivo'>) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        cumple
          ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200'
          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
      )}
    >
      {cumple ? 'Cumple' : 'No cumple'}
      {definitivo ? '' : ' (parcial)'}
    </Badge>
  )
}
