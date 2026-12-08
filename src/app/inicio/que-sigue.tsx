import { CalendarDaysIcon, MapPinIcon, QrCodeIcon } from 'lucide-react'
import { Link } from 'react-router'
import type { Sesion } from '@/features/auth'
import {
  fechaCompleta,
  horario,
  hoyLocal,
  proximaDe,
  useEventos,
  type Agenda,
  type Evento,
} from '@/features/eventos'
import { clasificarInscripciones, useMisInscripciones } from '@/features/inscripciones'
import { EsqueletoCifras } from '@/shared/components/esqueletos'
import { EstadoError } from '@/shared/components/estado-error'
import { RUTAS_APP, rutaEvento } from '@/shared/config/rutas'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { moduloPorId } from '../modulos/modulos'

/** Lo primero que se ve al entrar: el proximo evento del participante o lo pendiente de quien gestiona. */
export function QueSigue({ sesion }: { sesion: Sesion }) {
  const gestiona = sesion.rol === 'ORGANIZADOR' || sesion.rol === 'ADMINISTRADOR'
  const eventos = useEventos()
  const inscripciones = useMisInscripciones(gestiona ? undefined : sesion.usuarioId)
  if (eventos.isLoading || inscripciones.isLoading) {
    return gestiona ? <EsqueletoCifras /> : <Skeleton className="h-40 rounded-xl" />
  }
  const fallida = [eventos, inscripciones].find((consulta) => consulta.isError)
  if (fallida || !eventos.data) {
    return <EstadoError error={fallida?.error} alReintentar={() => fallida?.refetch()} />
  }
  const hoy = hoyLocal()

  if (gestiona) {
    const vigentes = eventos.data.filter(
      (e) => e.estado !== 'CANCELADO' && e.estado !== 'FINALIZADO' && proximaDe(e, hoy),
    )
    const deHoy = vigentes.filter((e) => proximaDe(e, hoy)!.fechaInicio <= hoy).length
    const enRiesgo = vigentes.filter((e) => e.estado === 'EN_RIESGO').length
    return (
      <ul className="grid grid-cols-3 gap-3">
        <Cifra valor={deHoy} texto="Eventos hoy" ruta={moduloPorId('asistencia').ruta} />
        <Cifra valor={vigentes.length} texto="Por realizarse" ruta={RUTAS_APP.catalogo} />
        <Cifra valor={enRiesgo} texto="En riesgo por clima" ruta={moduloPorId('clima').ruta} />
      </ul>
    )
  }

  const { proximas } = clasificarInscripciones(inscripciones.data ?? [], eventos.data, hoy)
  const siguiente = proximas.find((fila) => fila.evento && fila.proxima)
  return siguiente ? (
    <Proximo
      evento={siguiente.evento!}
      agenda={siguiente.proxima!}
      conQr={sesion.rol === 'ESTUDIANTE' && siguiente.inscripcion.estado === 'INSCRITO'}
    />
  ) : (
    <Destacado etiqueta="Sin eventos próximos" titulo="Encuentra tu siguiente evento">
      <Button variant="secondary" asChild>
        <Link to={RUTAS_APP.catalogo}>Explorar eventos</Link>
      </Button>
    </Destacado>
  )
}

function Proximo({ evento, agenda, conQr }: { evento: Evento; agenda: Agenda; conQr: boolean }) {
  return (
    <Destacado etiqueta="Tu próximo evento" titulo={evento.titulo}>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <span className="flex items-center gap-1.5">
          <CalendarDaysIcon className="size-4" aria-hidden />
          {fechaCompleta(agenda.fechaInicio)} · {horario(agenda)}
        </span>
        {agenda.nombreEspacio && (
          <span className="flex items-center gap-1.5">
            <MapPinIcon className="size-4" aria-hidden />
            {agenda.nombreEspacio}
          </span>
        )}
      </p>
      <div className="flex flex-wrap gap-2">
        {conQr && (
          <Button variant="secondary" asChild>
            <Link to={moduloPorId('mi-qr').ruta}>
              <QrCodeIcon data-icon="inline-start" />
              Mostrar mi QR
            </Link>
          </Button>
        )}
        <Button variant="secondary" asChild>
          <Link to={rutaEvento(evento.idEvento)}>Ver detalles</Link>
        </Button>
      </div>
    </Destacado>
  )
}

function Destacado(props: { etiqueta: string; titulo: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl bg-primary p-5 text-primary-foreground">
      <p className="text-xs font-medium tracking-wide uppercase">{props.etiqueta}</p>
      <h2 className="text-xl font-semibold text-balance">{props.titulo}</h2>
      {props.children}
    </div>
  )
}

function Cifra({ valor, texto, ruta }: { valor: number; texto: string; ruta: string }) {
  return (
    <li>
      <Link
        to={ruta}
        className="flex h-full flex-col gap-1 rounded-xl border p-4 transition-shadow hover:shadow-md"
      >
        <span className="text-3xl font-semibold text-primary tabular-nums">{valor}</span>
        <span className="text-sm text-muted-foreground">{texto}</span>
      </Link>
    </li>
  )
}
