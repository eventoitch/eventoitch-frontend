import { CalendarDaysIcon, ClockIcon, MapPinIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { fechaCompleta, horario } from '@/features/eventos'
import type { FilaInscripcion } from '@/features/inscripciones'

/** Pase al estilo de una cartera digital: encabezado del evento, linea de corte y el codigo. */
export function Boleto({
  fila,
  titulo,
  children,
}: {
  fila: FilaInscripcion
  titulo: ReactNode
  children: ReactNode
}) {
  const { proxima } = fila
  return (
    <>
      <div className="flex flex-col justify-center gap-2 bg-primary p-5 text-primary-foreground md:w-72 md:shrink-0 md:p-7">
        <p className="text-xs font-medium tracking-wide uppercase opacity-80">Pase de entrada</p>
        {titulo}
        {proxima && (
          <ul className="flex flex-col gap-1 text-sm">
            <li className="flex items-center gap-2">
              <CalendarDaysIcon className="size-4 shrink-0" aria-hidden />
              {fechaCompleta(proxima.fechaInicio)}
            </li>
            <li className="flex items-center gap-2">
              <ClockIcon className="size-4 shrink-0" aria-hidden />
              {horario(proxima)}
            </li>
            {proxima.nombreEspacio && (
              <li className="flex items-center gap-2">
                <MapPinIcon className="size-4 shrink-0" aria-hidden />
                {proxima.nombreEspacio}
              </li>
            )}
          </ul>
        )}
      </div>
      <div className="relative border-t-2 border-dashed md:border-t-0 md:border-l-2" aria-hidden>
        <span className="absolute -top-3 -left-3 size-6 rounded-full bg-background" />
        <span className="absolute -top-3 -right-3 size-6 rounded-full bg-background md:top-auto md:right-auto md:-bottom-3 md:-left-3" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-3 p-5">
        {children}
      </div>
    </>
  )
}
