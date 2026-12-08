import {
  CalendarCheckIcon,
  CalendarClockIcon,
  CalendarDaysIcon,
  CloudRainIcon,
  MapPinIcon,
  QrCodeIcon,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router'
import type { Sesion } from '@/features/auth'
import { ClimaDeEvento } from '@/features/clima'
import {
  fechaCompleta,
  horario,
  hoyLocal,
  proximaDe,
  useEventos,
  type Agenda,
  type Evento,
} from '@/features/eventos'
import {
  clasificarInscripciones,
  useMisInscripciones,
  type FilaInscripcion,
} from '@/features/inscripciones'
import { QrGrande } from '@/features/qr'
import { EsqueletoCifras } from '@/shared/components/esqueletos'
import { EstadoBadge } from '@/shared/components/estado-badge'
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
    const atencion = vigentes.filter(
      (e) => e.estado === 'EN_RIESGO' || !proximaDe(e, hoy)!.nombreEspacio,
    )
    const cifras = (
      <ul className="grid grid-cols-3 gap-3">
        <Cifra
          icono={CalendarCheckIcon}
          valor={deHoy}
          texto="Eventos hoy"
          ruta={moduloPorId('asistencia').ruta}
        />
        <Cifra
          icono={CalendarClockIcon}
          valor={vigentes.length}
          texto="Por realizarse"
          ruta={RUTAS_APP.catalogo}
        />
        <Cifra
          icono={CloudRainIcon}
          alerta={enRiesgo > 0}
          valor={enRiesgo}
          texto="En riesgo por clima"
          ruta={moduloPorId('clima').ruta}
        />
      </ul>
    )
    return (
      <div className="flex flex-col gap-4">
        {cifras}
        {atencion.length > 0 && (
          <section aria-label="Requiere atención" className="rounded-xl border p-4">
            <h2 className="font-medium">Requiere atención</h2>
            <ul className="divide-y">
              {atencion.slice(0, 5).map((e) => (
                <li key={e.idEvento} className="flex items-center justify-between gap-3 py-2">
                  <Link to={rutaEvento(e.idEvento)} className="truncate text-sm hover:underline">
                    {e.titulo}
                  </Link>
                  <EstadoBadge tono={e.estado === 'EN_RIESGO' ? 'riesgo' : 'espera'}>
                    {e.estado === 'EN_RIESGO' ? 'En riesgo' : 'Sin lugar'}
                  </EstadoBadge>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    )
  }

  const { proximas } = clasificarInscripciones(inscripciones.data ?? [], eventos.data, hoy)
  const siguiente = proximas.find((fila) => fila.evento && fila.proxima)
  return siguiente ? (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start [&>:first-child]:flex-1">
      <Proximo
        evento={siguiente.evento!}
        agenda={siguiente.proxima!}
        invitado={sesion.rol === 'INVITADO'}
        pase={
          sesion.rol === 'ESTUDIANTE' && siguiente.inscripcion.estado === 'INSCRITO'
            ? siguiente
            : undefined
        }
      />
      <ClimaDeEvento evento={siguiente.evento!} />
    </div>
  ) : (
    <Destacado etiqueta="Sin eventos próximos" titulo="Encuentra tu siguiente evento">
      <Button variant="secondary" asChild>
        <Link to={RUTAS_APP.catalogo}>Explorar eventos</Link>
      </Button>
    </Destacado>
  )
}

function Proximo({
  evento,
  agenda,
  pase,
  invitado,
}: {
  evento: Evento
  agenda: Agenda
  pase?: FilaInscripcion
  invitado: boolean
}) {
  return (
    <Destacado etiqueta="Tu próximo evento" titulo={evento.titulo}>
      <p className="text-3xl font-semibold">{cuentaRegresiva(agenda.fechaInicio, hoyLocal())}</p>
      {invitado && (
        <p className="text-sm">Tu asistencia la registra el organizador en la entrada.</p>
      )}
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
        {pase && (
          <QrGrande fila={pase}>
            <Button variant="secondary">
              <QrCodeIcon data-icon="inline-start" />
              Mostrar mi QR
            </Button>
          </QrGrande>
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

function Cifra({
  icono: Icono,
  valor,
  texto,
  ruta,
  alerta = false,
}: {
  icono: LucideIcon
  valor: number
  texto: string
  ruta: string
  alerta?: boolean
}) {
  return (
    <li>
      <Link
        to={ruta}
        data-alerta={alerta}
        className="group flex h-full flex-col gap-2 rounded-xl border bg-linear-to-b from-accent/60 to-card p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg data-[alerta=true]:border-destructive/40 data-[alerta=true]:from-destructive/10"
      >
        <Icono
          className="size-5 text-primary group-data-[alerta=true]:text-destructive"
          aria-hidden
        />
        <span className="text-4xl font-semibold text-primary tabular-nums group-data-[alerta=true]:text-destructive">
          {valor}
        </span>
        <span className="text-sm text-muted-foreground">{texto}</span>
      </Link>
    </li>
  )
}

/** "Hoy", "Mañana" o "Faltan 5 días", contando dias de calendario. */
function cuentaRegresiva(fecha: string, hoy: string) {
  const dias = Math.round((Date.parse(fecha) - Date.parse(hoy)) / 86_400_000)
  if (dias <= 0) return 'Es hoy'
  return dias === 1 ? 'Es mañana' : `Faltan ${dias} días`
}
