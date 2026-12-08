import { ClockIcon, MapPinIcon, TicketIcon } from 'lucide-react'
import { Link } from 'react-router'
import { rutaEvento } from '@/shared/config/rutas'
import { Badge } from '@/shared/ui/badge'
import { etiquetaTemporal, type EventoCatalogo } from '../lib/catalogo'
import { horario, partesFecha } from '../lib/formato'
import { AgregarCalendario } from './agregar-calendario'
import { CarruselPortada } from './carrusel-portada'

interface PortadaProps {
  destacado: EventoCatalogo | undefined
  vigentes: number
  estaSemana: number
  hoy: string
}

/**
 * Portada del catalogo: cabecera como la de las demas pestanas y debajo el proximo evento
 * sobre una imagen. Es lo primero que un estudiante quiere saber al entrar.
 */
export function Portada({ destacado, vigentes, estaSemana, hoy }: PortadaProps) {
  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 rounded-2xl border bg-linear-to-r from-accent to-card p-5 sm:flex-row sm:items-center">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
          <TicketIcon className="size-6" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h1 className="text-2xl font-semibold tracking-tight">Encuentra tu próximo evento</h1>
          <p className="text-muted-foreground">
            Revisa las fechas, agrégalas a tu calendario e inscríbete.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="h-7 bg-card px-3 text-sm">
            {vigentes === 1 ? '1 evento vigente' : `${vigentes} eventos vigentes`}
          </Badge>
          {estaSemana > 0 && (
            <Badge variant="outline" className="h-7 bg-card px-3 text-sm">
              {estaSemana === 1 ? '1 esta semana' : `${estaSemana} esta semana`}
            </Badge>
          )}
        </div>
      </header>
      <Destacado item={destacado} hoy={hoy} />
    </section>
  )
}

function Destacado({ item, hoy }: { item: EventoCatalogo | undefined; hoy: string }) {
  const agenda = item?.proxima
  return (
    <div className="relative isolate flex min-h-80 overflow-hidden rounded-2xl bg-muted sm:min-h-72">
      <CarruselPortada />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/45 to-black/10" />
      {item && agenda ? (
        <section
          aria-label="Próximo evento"
          className="mt-auto flex w-full flex-col gap-3 p-6 text-white sm:p-8"
        >
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">Próximo evento</Badge>
            {etiquetaTemporal(agenda, hoy) && (
              <Badge className="bg-white text-black">{etiquetaTemporal(agenda, hoy)}</Badge>
            )}
          </div>
          <h2 className="text-2xl font-semibold text-balance sm:text-3xl">
            <Link
              to={rutaEvento(item.evento.idEvento)}
              className="underline-offset-4 outline-none hover:underline focus-visible:underline"
            >
              {item.evento.titulo}
            </Link>
          </h2>
          <ul className="flex flex-col gap-1 text-sm text-white/85 sm:flex-row sm:gap-4">
            <li className="flex items-center gap-1.5 first-letter:uppercase">
              {fechaLarga(agenda.fechaInicio)}
            </li>
            <li className="flex items-center gap-1.5">
              <ClockIcon className="size-4" aria-hidden />
              {horario(agenda)}
            </li>
            {agenda.nombreEspacio && (
              <li className="flex items-center gap-1.5">
                <MapPinIcon className="size-4" aria-hidden />
                {agenda.nombreEspacio}
              </li>
            )}
          </ul>
          <AgregarCalendario
            item={item}
            conTexto
            className="w-fit bg-white text-black hover:bg-white/90"
          />
        </section>
      ) : (
        <p className="mt-auto p-6 text-sm text-white/85 sm:p-8">
          Las fechas de los próximos eventos aparecerán aquí.
        </p>
      )}
    </div>
  )
}

const fechaLarga = (iso: string) => {
  const { diaSemana, dia, mes } = partesFecha(iso)
  return `${diaSemana} ${dia} ${mes}`
}
