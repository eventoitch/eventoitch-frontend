import { CalendarPlusIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/shared/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'
import type { EventoCatalogo } from '../lib/catalogo'
import { descargarIcs } from '../lib/ics'

interface AgregarCalendarioProps {
  item: EventoCatalogo
  /** Boton con texto (portada) o solo icono con tooltip (tarjetas). */
  conTexto?: boolean
  className?: string
}

/**
 * Descarga la proxima programacion del evento como .ics y lo confirma con un toast. No necesita
 * sesion ni backend: los datos ya estan en el catalogo.
 */
export function AgregarCalendario({ item, conTexto = false, className }: AgregarCalendarioProps) {
  const { evento, proxima } = item
  if (!proxima) return null

  function agregar() {
    descargarIcs({
      idAgenda: proxima!.idAgenda,
      titulo: evento.titulo,
      descripcion: evento.descripcion,
      lugar: proxima!.nombreEspacio,
      fechaInicio: proxima!.fechaInicio,
      fechaFin: proxima!.fechaFin,
      horaInicio: proxima!.horaInicio,
      horaFin: proxima!.horaFin,
    })
    toast.success(`${evento.titulo} se descargó para tu calendario`, {
      description: 'Abre el archivo para agregarlo a Google Calendar, Outlook o tu teléfono.',
    })
  }

  const etiqueta = `Agregar ${evento.titulo} a mi calendario`
  if (conTexto) {
    return (
      <Button
        variant="secondary"
        size="sm"
        className={className}
        onClick={agregar}
        aria-label={etiqueta}
      >
        <CalendarPlusIcon data-icon="inline-start" />
        Agregar a mi calendario
      </Button>
    )
  }
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className={className}
          onClick={agregar}
          aria-label={etiqueta}
        >
          <CalendarPlusIcon />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Agregar a mi calendario</TooltipContent>
    </Tooltip>
  )
}
