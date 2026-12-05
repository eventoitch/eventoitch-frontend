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
}

/**
 * Date Picker de shadcn (Popover + Calendar) en espanol. No deja elegir dias pasados porque el
 * catalogo solo tiene eventos presentes y futuros.
 */
export function SelectorFecha({ valor, alCambiar }: SelectorFechaProps) {
  const [abierto, setAbierto] = useState(false)
  const seleccionada = valor ? desdeIso(valor) : undefined
  const hoy = desdeIso(hoyLocal())

  return (
    <div className="flex items-center">
      <Popover open={abierto} onOpenChange={setAbierto}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            data-empty={!valor}
            aria-label={valor ? `Fecha: ${LEGIBLE.format(seleccionada!)}` : 'Elegir fecha'}
            className="justify-start font-normal data-[empty=true]:text-muted-foreground data-[empty=false]:rounded-r-none"
          >
            <CalendarIcon />
            {valor ? LEGIBLE.format(seleccionada!) : 'Fecha'}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            locale={es}
            selected={seleccionada}
            defaultMonth={seleccionada ?? hoy}
            disabled={{ before: hoy }}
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
