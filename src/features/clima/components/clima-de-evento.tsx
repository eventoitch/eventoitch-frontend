import { CloudSunIcon } from 'lucide-react'
import { useSesion } from '@/features/auth'
import { hoyLocal, proximaDe, useCategorias, type Evento } from '@/features/eventos'
import { useUltimaConsulta } from '../queries/useClima'
import { WidgetClima } from './widget-clima'

/** Widget para participantes: solo en eventos al aire libre o deportivos, y con sesion. */
export function ClimaDeEvento({ evento }: { evento: Evento }) {
  const sesion = useSesion()
  const categorias = useCategorias()
  const categoria = categorias.data?.find((c) => c.id === evento.categoriaId)?.nombre ?? ''
  const aplica = evento.esAlAireLibre === true || /deport/i.test(categoria)
  return sesion && aplica ? <Pronostico evento={evento} /> : null
}

function Pronostico({ evento }: { evento: Evento }) {
  const { data, isPending, isError } = useUltimaConsulta(evento.idEvento)
  const fecha = proximaDe(evento, hoyLocal())?.fechaInicio
  if (isPending || isError || !fecha) return null
  if (data?.fechaEvento === fecha)
    return (
      <div className="w-full max-w-xs">
        <WidgetClima consulta={data} titulo={evento.titulo} />
      </div>
    )
  return (
    <p className="flex max-w-xs items-center gap-3 rounded-3xl bg-linear-to-br from-blue-700 to-sky-600 p-5 text-sm text-white">
      <CloudSunIcon className="size-8 shrink-0" aria-hidden />
      El pronóstico de este evento aún no está disponible.
    </p>
  )
}
