import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

/** Diseño de las pantallas de Eventos, Agenda y Asistencia (copiado del front de pruebas anterior). */

/** Encabezado de pantalla: titulo, descripcion breve y acciones a la derecha. */
export function EncabezadoPagina({
  titulo,
  descripcion,
  children,
}: {
  titulo: string
  descripcion?: string
  children?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{titulo}</h1>
        {descripcion && <p className="text-sm text-muted-foreground">{descripcion}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  )
}

/** Tarjeta con titulo opcional, para agrupar cada bloque de una pantalla. */
export function Bloque({
  titulo,
  descripcion,
  children,
  className,
  etiqueta,
}: {
  titulo?: string
  descripcion?: string
  children: ReactNode
  className?: string
  etiqueta?: string
}) {
  return (
    <Card className={cn('gap-4', className)} aria-label={etiqueta}>
      {titulo && (
        <CardHeader>
          <CardTitle className="text-base">{titulo}</CardTitle>
          {descripcion && <CardDescription>{descripcion}</CardDescription>}
        </CardHeader>
      )}
      <CardContent className={cn(!titulo && 'pt-6')}>{children}</CardContent>
    </Card>
  )
}

/** Tarjeta de cifra: rotulo chico y numero grande. */
export function Metrica({ titulo, valor }: { titulo: string; valor: ReactNode }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription>{titulo}</CardDescription>
        <CardTitle className="text-3xl">{valor}</CardTitle>
      </CardHeader>
    </Card>
  )
}

const ESTADOS: Record<string, [string, string]> = {
  PROGRAMADO: ['Programado', 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200'],
  EN_RIESGO: ['En riesgo', 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200'],
  MANTENIDO: ['Mantenido', 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200'],
  REPROGRAMADO: [
    'Reprogramado',
    'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200',
  ],
  CAMBIO_UBICACION: [
    'Cambio de ubicación',
    'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200',
  ],
  CANCELADO: ['Cancelado', 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200'],
  FINALIZADO: ['Finalizado', 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200'],
  OCUPADO: ['Ocupado', 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200'],
  DISPONIBLE: ['Disponible', 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200'],
}

/** Estado de evento o de espacio con su color. */
export function EstadoBadge({ estado }: { estado: string }) {
  const [texto, clase] = ESTADOS[estado] ?? [estado, '']
  return (
    <Badge variant="secondary" className={cn('font-medium', clase)}>
      {texto}
    </Badge>
  )
}

/** Barra de filtros: los campos van en fila y se ajustan en pantallas chicas. */
export function BarraFiltros({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mb-4 flex flex-wrap items-end gap-3', className)}>{children}</div>
}

/** Nota para lo que todavia no esta conectado: aparece en lugar de la accion o el dato faltante. */
export function Falta({ texto }: { texto: string }) {
  return (
    <span className="inline-flex items-center rounded-md border border-dashed px-1.5 py-0.5 text-xs italic text-muted-foreground">
      {texto}
    </span>
  )
}

/** Confirmacion antes de una accion destructiva o que cambia el estado de algo. */
export function Confirmar({
  abierto,
  onCerrar,
  titulo,
  descripcion,
  accion,
  destructivo,
  onConfirmar,
}: {
  abierto: boolean
  onCerrar: () => void
  titulo: string
  descripcion: string
  accion: string
  destructivo?: boolean
  onConfirmar: () => void
}) {
  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{titulo}</DialogTitle>
          <DialogDescription>{descripcion}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button variant={destructivo ? 'destructive' : 'default'} onClick={onConfirmar}>
            {accion}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
