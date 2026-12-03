import { IdCard } from 'lucide-react'

/**
 * Logo de EventoITCH con el patron de marca de los bloques de shadcn: icono en un cuadro
 * `bg-primary` y el nombre al lado. El icono es un gafete de evento.
 */
export function Marca() {
  return (
    <span className="flex items-center gap-2 font-medium">
      <span className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <IdCard className="size-4" />
      </span>
      EventoITCH
    </span>
  )
}
