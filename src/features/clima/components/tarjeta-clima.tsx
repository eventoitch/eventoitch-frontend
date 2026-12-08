import { DropletsIcon, MapPinIcon, ThermometerIcon, WindIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { toast } from 'sonner'
import { BloqueFecha, horario } from '@/features/eventos'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Spinner } from '@/shared/ui/spinner'
import { DecisionDialog } from './decision-dialog'
import type { Programacion } from '../lib/programaciones'
import { useConsultarClima, useUltimaConsulta } from '../queries/useClima'
import type { ConsultaClima } from '../types/consulta-clima'

const hora = (valor: string) => valor.slice(0, 5)
const HORA_CONSULTA = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

/** La ultima consulta del evento solo sirve si es de este dia y horario. */
const esDe = (consulta: ConsultaClima | null | undefined, { fecha, agenda }: Programacion) =>
  consulta?.fechaEvento === fecha && hora(consulta.horaInicio) === hora(agenda.horaInicio)
    ? consulta
    : null

/** Un horario al aire libre con su pronostico: el ultimo consultado o el boton para consultarlo. */
export function TarjetaClima({ programacion }: { programacion: Programacion }) {
  const idTitulo = useId()
  const { evento, agenda, fecha } = programacion
  const ultima = useUltimaConsulta(evento.idEvento)
  const consultar = useConsultarClima()
  const consulta = esDe(ultima.data, programacion)
  const [decidiendo, setDecidiendo] = useState(false)
  const pideDecision =
    evento.estado === 'EN_RIESGO' ||
    (Boolean(consulta?.alertaRiesgo) && evento.estado !== 'MANTENIDO')

  const pedirPronostico = () =>
    consultar.mutate(
      {
        eventoId: evento.idEvento,
        fecha,
        horaInicio: agenda.horaInicio,
        horaFin: agenda.horaFin,
        esAlAireLibre: true,
      },
      { onError: (error) => toast.error(leerErrorApi(error).mensaje) },
    )

  return (
    <article
      aria-labelledby={idTitulo}
      data-riesgo={consulta?.alertaRiesgo ?? false}
      className="flex flex-col gap-4 rounded-xl border bg-card p-4 data-[riesgo=true]:border-destructive/50 sm:flex-row sm:items-start"
    >
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <BloqueFecha fecha={fecha} />
        <div className="flex min-w-0 flex-col gap-1">
          <h3 id={idTitulo} className="truncate font-medium">
            {evento.titulo}
          </h3>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-muted-foreground">
            <span>{horario(agenda)}</span>
            {agenda.nombreEspacio && (
              <span className="flex items-center gap-1">
                <MapPinIcon className="size-3.5" aria-hidden />
                {agenda.nombreEspacio}
              </span>
            )}
          </p>
          {consulta && <Pronostico consulta={consulta} />}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 self-start">
        {pideDecision && (
          <Button size="sm" onClick={() => setDecidiendo(true)}>
            Decidir
          </Button>
        )}
        <Button
          variant={consulta || pideDecision ? 'outline' : 'default'}
          size="sm"
          disabled={consultar.isPending || ultima.isPending}
          onClick={pedirPronostico}
        >
          {consultar.isPending && <Spinner data-icon="inline-start" />}
          {consulta ? 'Actualizar' : 'Consultar clima'}
        </Button>
      </div>
      <DecisionDialog programacion={programacion} open={decidiendo} onOpenChange={setDecidiendo} />
    </article>
  )
}

function Pronostico({ consulta }: { consulta: ConsultaClima }) {
  return (
    <div className="mt-2 flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <Badge variant={consulta.alertaRiesgo ? 'destructive' : 'secondary'}>
          {consulta.alertaRiesgo ? 'En riesgo' : 'Sin riesgo'}
        </Badge>
        <span className="flex items-center gap-1">
          <ThermometerIcon className="size-4 text-muted-foreground" aria-hidden />
          {consulta.condicionClimatica}, {Math.round(consulta.temperatura)} °C
        </span>
        <span className="flex items-center gap-1">
          <DropletsIcon className="size-4 text-muted-foreground" aria-hidden />
          {consulta.probabilidadLluvia} % de lluvia
        </span>
        <span className="flex items-center gap-1">
          <WindIcon className="size-4 text-muted-foreground" aria-hidden />
          Viento de {Math.round(consulta.velocidadViento)} km/h
        </span>
      </div>
      {consulta.motivosRiesgo.length > 0 && (
        <ul className="list-disc pl-5 text-sm text-destructive">
          {consulta.motivosRiesgo.map((motivo) => (
            <li key={motivo}>{motivo}</li>
          ))}
        </ul>
      )}
      <p className="text-xs text-muted-foreground">
        Consultado el {HORA_CONSULTA.format(new Date(consulta.fechaConsulta))}
      </p>
    </div>
  )
}
