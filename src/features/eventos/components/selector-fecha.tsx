import { CalendarIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { es } from 'react-day-picker/locale'
import { Button } from '@/shared/ui/button'
import { Calendar } from '@/shared/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'
import { hoyLocal } from '../lib/catalogo'

const desdeIso = (iso: string) => {
  const [anio, mes, dia] = iso.split('-').map(Number)
  return new Date(anio, mes - 1, dia)
}

const LEGIBLE = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

interface SelectorFechaProps {
  /** AAAA-MM-DD o vacio. */
  valor: string
  alCambiar: (fecha: string) => void
  /** Para enlazarlo con un `<label htmlFor>`. */
  id?: string
  /** Nombre accesible y texto del boton vacio; sin el, "Elegir fecha" y "Fecha". */
  nombre?: string
  /** Primer dia elegible (AAAA-MM-DD); por omision hoy, `null` para cualquier dia. */
  desde?: string | null
  invalido?: boolean
}

/**
 * Date Picker de shadcn (Popover + Calendar) en espanol. Por omision no deja elegir dias pasados:
 * el catalogo y las programaciones nuevas son de hoy en adelante.
 */
export function SelectorFecha({
  valor,
  alCambiar,
  id,
  nombre,
  desde = hoyLocal(),
  invalido,
}: SelectorFechaProps) {
  const [abierto, setAbierto] = useState(false)
  const seleccionada = valor ? desdeIso(valor) : undefined
  const minimo = desde ? desdeIso(desde) : undefined
  const legible = seleccionada && LEGIBLE.format(seleccionada)

  return (
    <div className="flex items-center">
      <Popover open={abierto} onOpenChange={setAbierto}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            variant="outline"
            data-empty={!valor}
            aria-invalid={invalido}
            aria-label={legible ? `${nombre ?? 'Fecha'}: ${legible}` : (nombre ?? 'Elegir fecha')}
            className="flex-1 justify-start font-normal data-[empty=true]:text-muted-foreground data-[empty=false]:rounded-r-none"
          >
            <CalendarIcon />
            {legible ?? nombre ?? 'Fecha'}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            locale={es}
            selected={seleccionada}
            defaultMonth={seleccionada ?? minimo}
            disabled={minimo && { before: minimo }}
            onSelect={(fecha) => {
              alCambiar(fecha ? hoyLocal(fecha) : '')
              setAbierto(false)
            }}
          />
        </PopoverContent>
      </Popover>
      {valor && (
        <Button
          variant="outline"
          size="icon"
          className="rounded-l-none border-l-0"
          aria-label="Quitar fecha"
          onClick={() => alCambiar('')}
        >
          <XIcon />
        </Button>
      )}
    </div>
  )
}
