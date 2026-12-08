import {
  CircleCheckIcon,
  CircleSlashIcon,
  ClockIcon,
  TriangleAlertIcon,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge } from '@/shared/ui/badge'

export type Tono = 'bien' | 'espera' | 'riesgo' | 'neutro'

const TONOS: Record<Tono, { icono: LucideIcon; clase: string }> = {
  bien: { icono: CircleCheckIcon, clase: 'bg-primary text-primary-foreground' },
  espera: { icono: ClockIcon, clase: 'bg-accent text-accent-foreground border-primary/20' },
  riesgo: { icono: TriangleAlertIcon, clase: 'bg-destructive/10 text-destructive' },
  neutro: { icono: CircleSlashIcon, clase: 'bg-muted text-muted-foreground' },
}

/** Estado con color e icono, para que no dependa solo del color. */
export function EstadoBadge({ tono, children }: { tono: Tono; children: ReactNode }) {
  const { icono: Icono, clase } = TONOS[tono]
  return (
    <Badge className={clase}>
      <Icono aria-hidden />
      {children}
    </Badge>
  )
}
