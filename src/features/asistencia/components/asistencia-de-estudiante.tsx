import {
  ArrowRightIcon,
  AwardIcon,
  CheckCircle2Icon,
  ClockIcon,
  UserCheckIcon,
  XCircleIcon,
} from 'lucide-react'
import { Link } from 'react-router'
import { useSesion } from '@/features/auth'
import { fechaCompleta } from '@/features/eventos'
import { EstadoError } from '@/shared/components/estado-error'
import { Button } from '@/shared/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/shared/ui/empty'
import { Skeleton } from '@/shared/ui/skeleton'
import { useAsistenciaDeEstudiante } from '../queries/useAsistencia'
import type { Avance, EventoEstudiante } from '../types/asistencia'

const SITUACION = {
  PRESENTE: {
    nombre: 'Presente',
    icono: CheckCircle2Icon,
    clase: 'border-primary/30 bg-accent text-primary',
  },
  FALTA: {
    nombre: 'Falta',
    icono: XCircleIcon,
    clase: 'border-destructive/30 bg-destructive/10 text-destructive',
  },
  PENDIENTE: { nombre: 'Pendiente', icono: ClockIcon, clase: 'border-dashed' },
} as const

const RUTA_CONSTANCIAS = '/panel/constancias'

function mensajeConstancia(a: Avance) {
  if (a.cumple) return 'Ya cumples la asistencia para tu constancia.'
  if (a.definitivo) return 'No se alcanzó la asistencia mínima.'
  const faltan = Math.ceil((a.porcentajeMinimo / 100) * a.diasDelEvento) - a.diasAsistidos
  return faltan === 1
    ? 'Te falta 1 día para tu constancia.'
    : `Te faltan ${faltan} días para tu constancia.`
}

/** Asistencia de un estudiante en cada evento en el que esta inscrito. */
export function AsistenciaDeEstudiante({ estudianteId }: { estudianteId: number }) {
  const consulta = useAsistenciaDeEstudiante(estudianteId)
  const propia = useSesion()?.usuarioId === estudianteId

  if (consulta.isError) {
    return <EstadoError error={consulta.error} alReintentar={() => consulta.refetch()} />
  }
  if (!consulta.data) return <Skeleton className="h-48 rounded-xl" aria-busy="true" />
  if (consulta.data.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <UserCheckIcon />
          </EmptyMedia>
          <EmptyTitle>Sin eventos inscritos</EmptyTitle>
          <EmptyDescription>La asistencia aparece al inscribirse a un evento.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <ul className="grid gap-4 2xl:grid-cols-2">
      {consulta.data.map((evento) => (
        <li key={evento.inscripcionId}>
          <TarjetaAsistencia evento={evento} propia={propia} />
        </li>
      ))}
    </ul>
  )
}

/** Un evento: cuanto lleva (anillo), que le falta (frase) y que paso cada dia (casillas). */
function TarjetaAsistencia({ evento, propia }: { evento: EventoEstudiante; propia: boolean }) {
  const porcentaje = Math.round(evento.porcentaje)
  const perdida = !evento.cumple && evento.definitivo
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border bg-card md:flex-row">
      <div className="flex items-center gap-4 bg-accent/60 p-5 md:w-56 md:shrink-0 md:flex-col md:justify-center md:text-center">
        <div
          role="progressbar"
          aria-label={`Avance de ${evento.titulo}`}
          aria-valuenow={porcentaje}
          aria-valuemin={0}
          aria-valuemax={100}
          className="grid size-24 shrink-0 place-items-center rounded-full md:size-32"
          style={{
            background: `conic-gradient(var(--${perdida ? 'destructive' : 'primary'}) ${porcentaje}%, var(--border) 0)`,
          }}
        >
          <span className="grid size-[78%] place-items-center rounded-full bg-card text-2xl font-semibold tabular-nums md:text-3xl">
            {porcentaje}%
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          {evento.diasAsistidos} de {evento.diasDelEvento} días
          <span className="block">Mínimo: {evento.porcentajeMinimo}%</span>
        </p>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">{evento.titulo}</h2>
          <p className={`text-sm font-medium ${perdida ? 'text-destructive' : 'text-primary'}`}>
            {mensajeConstancia(evento)}
          </p>
        </div>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-2">
          {evento.dias.map((dia) => {
            const { nombre, icono: Icono, clase } = SITUACION[dia.situacion]
            return (
              <li
                key={dia.fecha}
                className={`flex items-center gap-2 rounded-xl border p-3 ${clase}`}
              >
                <Icono className="size-5 shrink-0" aria-hidden />
                <span className="flex min-w-0 flex-col">
                  <span className="text-sm font-semibold">{nombre}</span>
                  <span className="text-xs text-muted-foreground">{fechaCompleta(dia.fecha)}</span>
                </span>
              </li>
            )
          })}
        </ul>
        {propia && evento.cumple && (
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            <p className="flex items-center gap-2 text-sm font-medium">
              <AwardIcon className="size-5 text-primary" aria-hidden />
              {evento.definitivo
                ? 'Tu constancia te espera.'
                : 'Podrás obtenerla cuando termine el evento.'}
            </p>
            <Button size="sm" asChild>
              <Link to={RUTA_CONSTANCIAS}>
                Ir a mis constancias
                <ArrowRightIcon data-icon="inline-end" />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </article>
  )
}
