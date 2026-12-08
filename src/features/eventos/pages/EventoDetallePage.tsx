import { ArrowLeftIcon, CalendarXIcon, MapPinIcon, SunIcon, UsersIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { RUTAS_APP } from '@/shared/config/rutas'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/ui/empty'
import { Separator } from '@/shared/ui/separator'
import { Skeleton } from '@/shared/ui/skeleton'
import { AgregarCalendario } from '../components/agregar-calendario'
import { BloqueFecha } from '../components/bloque-fecha'
import { AVISOS } from '../lib/avisos'
import { armarCatalogo, etiquetaTemporal, eventoAbierto, hoyLocal } from '../lib/catalogo'
import { fechaCompleta, hastaCuando, horario } from '../lib/formato'
import { imagenDeEvento } from '../lib/imagenes-portada'
import { useEvento } from '../queries/useEventos'
import type { Agenda, Evento } from '../types/evento'

/** Lo que la tarjeta de inscripcion necesita saber del evento. */
export interface DatosInscripcion {
  eventoId: number
  titulo: string
  /** El evento acepta inscripciones (no esta cerrado ni ya paso). */
  abierta: boolean
}

interface EventoDetallePageProps {
  /**
   * Accion de inscripcion que pone la app (feature inscripciones). Llega como prop para que eventos
   * no dependa de inscripciones: inscripciones si usa eventos ("Mis inscripciones").
   */
  accionInscripcion?: (datos: DatosInscripcion) => ReactNode
  /** Contenido de otra feature bajo la inscripcion, por ejemplo el clima. */
  complemento?: (evento: Evento) => ReactNode
}

/**
 * Detalle publico de un evento (/eventos/:id): descripcion, todas sus fechas y lugares, y la tarjeta
 * de inscripcion. Se ve con o sin sesion; inscribirse pide iniciar sesion y regresa aqui.
 */
export function EventoDetallePage({ accionInscripcion, complemento }: EventoDetallePageProps) {
  const id = Number(useParams().id)
  const evento = useEvento(id)

  if (evento.isPending) return <Cargando />
  if (evento.isError) {
    const error = leerErrorApi(evento.error)
    return error.status === 404 ? (
      <NoExiste />
    ) : (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Alert variant="destructive">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            {error.mensaje}
            <Button variant="outline" size="sm" onClick={() => evento.refetch()}>
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    )
  }
  return (
    <Detalle evento={evento.data} accionInscripcion={accionInscripcion} complemento={complemento} />
  )
}

function Detalle({
  evento,
  accionInscripcion,
  complemento,
}: { evento: Evento } & EventoDetallePageProps) {
  const hoy = hoyLocal()
  const [item] = armarCatalogo([evento], hoy)
  const proxima = item?.proxima ?? null
  const cuando = proxima && etiquetaTemporal(proxima, hoy)
  const aviso = AVISOS[evento.estado]
  const imagen = imagenDeEvento(evento)
  const programaciones = [...(evento.agendas ?? [])].sort((a, b) =>
    `${a.fechaInicio}${a.horaInicio}`.localeCompare(`${b.fechaInicio}${b.horaInicio}`),
  )

  return (
    <article className="pb-16">
      <header className="relative isolate overflow-hidden">
        <img
          src={imagen.src}
          alt=""
          className="absolute inset-0 -z-10 size-full object-cover"
          style={{ objectPosition: imagen.foco }}
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/55 to-black/25" />
        <div className="mx-auto flex min-h-64 w-full max-w-6xl flex-col justify-end gap-4 px-4 pt-6 pb-8 text-white sm:min-h-72 sm:px-6">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="mb-auto w-fit text-white hover:bg-white/15 hover:text-white"
          >
            <Link to={RUTAS_APP.catalogo}>
              <ArrowLeftIcon data-icon="inline-start" />
              Todos los eventos
            </Link>
          </Button>
          <div className="flex flex-wrap gap-2">
            {cuando && <Badge className="bg-white text-black">{cuando}</Badge>}
            {aviso && <Badge variant="secondary">{aviso}</Badge>}
            {evento.estado === 'CANCELADO' && <Badge variant="destructive">Cancelado</Badge>}
            {evento.estado === 'FINALIZADO' && <Badge variant="secondary">Finalizado</Badge>}
          </div>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {evento.titulo}
          </h1>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 pt-8 sm:px-6 lg:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-8">
          <section aria-labelledby="acerca" className="flex flex-col gap-2">
            <h2 id="acerca" className="text-lg font-semibold">
              Acerca del evento
            </h2>
            <p className="max-w-prose whitespace-pre-line text-muted-foreground">
              {evento.descripcion ?? 'El organizador no agregó una descripción.'}
            </p>
          </section>
          <section aria-labelledby="fechas" className="flex flex-col gap-3">
            <h2 id="fechas" className="text-lg font-semibold">
              Fechas y lugar
            </h2>
            {programaciones.length > 0 ? (
              <ul className="flex flex-col gap-3">
                {programaciones.map((agenda) => (
                  <Programacion key={agenda.idAgenda} agenda={agenda} hoy={hoy} />
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">Las fechas están por confirmar.</p>
            )}
          </section>
        </div>

        <aside>
          <section aria-labelledby="inscripcion" className="lg:sticky lg:top-20">
            <Card>
              <CardHeader>
                <CardTitle>
                  <h2 id="inscripcion">Inscripción</h2>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                  {evento.cupoMaximo !== null && (
                    <li className="flex items-center gap-2">
                      <UsersIcon className="size-4" aria-hidden />
                      Cupo de {evento.cupoMaximo} personas
                    </li>
                  )}
                  {evento.esAlAireLibre && (
                    <li className="flex items-center gap-2">
                      <SunIcon className="size-4" aria-hidden />
                      Al aire libre: se confirma según el clima
                    </li>
                  )}
                </ul>
                {accionInscripcion?.({
                  eventoId: evento.idEvento,
                  titulo: evento.titulo,
                  abierta: eventoAbierto(evento, hoy),
                })}
                {item?.proxima && (
                  <>
                    <Separator />
                    <AgregarCalendario item={item} conTexto className="w-full" />
                  </>
                )}
              </CardContent>
            </Card>
            <div className="mt-4">{complemento?.(evento)}</div>
          </section>
        </aside>
      </div>
    </article>
  )
}

function Programacion({ agenda, hoy }: { agenda: Agenda; hoy: string }) {
  const termino = (agenda.fechaFin ?? agenda.fechaInicio) < hoy
  const hasta = hastaCuando(agenda)
  return (
    <li
      data-termino={termino}
      className="flex items-center gap-4 rounded-xl border p-3 data-[termino=true]:opacity-60"
    >
      <BloqueFecha fecha={agenda.fechaInicio} resaltar={etiquetaTemporal(agenda, hoy) !== null} />
      <div className="flex min-w-0 flex-col gap-0.5 text-sm">
        <p className="font-medium first-letter:uppercase">
          {fechaCompleta(agenda.fechaInicio)}
          {hasta && (
            <span className="font-normal text-muted-foreground"> ({hasta.toLowerCase()})</span>
          )}
        </p>
        <p className="text-muted-foreground">{horario(agenda)}</p>
        {agenda.nombreEspacio && (
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <MapPinIcon className="size-3.5" aria-hidden />
            {agenda.nombreEspacio}
          </p>
        )}
      </div>
      {termino && (
        <Badge variant="outline" className="ml-auto">
          Ya pasó
        </Badge>
      )}
    </li>
  )
}

function Cargando() {
  return (
    <div aria-busy="true">
      <Skeleton className="h-64 rounded-none sm:h-72" />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 pt-8 sm:px-6 lg:grid-cols-[1fr_22rem]">
        <Skeleton className="h-48" />
        <Skeleton className="h-56" />
      </div>
    </div>
  )
}

function NoExiste() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CalendarXIcon />
          </EmptyMedia>
          <EmptyTitle>Este evento no existe o ya no está disponible</EmptyTitle>
          <EmptyDescription>Puede que el organizador lo haya dado de baja.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild>
            <Link to={RUTAS_APP.catalogo}>Ver todos los eventos</Link>
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}
