import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, CalendarDays, Clock, MapPin, Pencil, Trash2 } from 'lucide-react'
import { Bloque, EncabezadoPagina } from '../../components/Diseno'
import { EstadoCarga, EstadoError, EstadoVacio } from '../../components/Estados'
import { botonSecundario } from '../../components/estilos'
import { horario, rangoLegible } from '../../components/formato'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { eliminarAgenda, obtenerAgenda, type Agenda } from './api'
import { ReprogramarDialog } from './ReprogramarDialog'
import { useMutacionAgenda } from './useMutacionAgenda'

/** Todos los datos de una programacion de agenda (GET /api/agenda/{id}) con sus acciones. */
export function AgendaDetallePage() {
  const id = Number(useParams().id)
  const valido = Number.isInteger(id) && id > 0
  const consulta = useQuery({
    queryKey: ['agenda', 'una', id],
    queryFn: () => obtenerAgenda(id),
    enabled: valido,
  })

  if (!valido) return <EstadoVacio mensaje="Programación no encontrada" />
  if (consulta.isPending) return <EstadoCarga />
  if (consulta.isError) return <EstadoError error={consulta.error} />
  return <Detalle agenda={consulta.data} />
}

function Detalle({ agenda }: { agenda: Agenda }) {
  const navigate = useNavigate()
  const [reprogramar, setReprogramar] = useState<Agenda | null>(null)
  const eliminar = useMutacionAgenda(eliminarAgenda)
  const liberada = agenda.estatus === 0

  const datos = [
    {
      nombre: 'Espacio',
      valor: agenda.nombreEspacio ?? `Espacio ${agenda.espacioId}`,
      Icono: MapPin,
    },
    {
      nombre: 'Fechas',
      valor: rangoLegible(agenda.fechaInicio, agenda.fechaFin),
      Icono: CalendarDays,
    },
    { nombre: 'Horario', valor: horario(agenda.horaInicio, agenda.horaFin), Icono: Clock },
  ]

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <Link
        to="/agenda"
        className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:underline"
      >
        <ArrowLeft className="size-4" />
        Volver a la agenda
      </Link>
      <div className="-mb-6">
        <EncabezadoPagina
          titulo={agenda.tituloEvento ?? `Programación ${agenda.idAgenda}`}
          descripcion={`Programación #${agenda.idAgenda}`}
        >
          {liberada && <Badge variant="outline">Liberada</Badge>}
          <Link to={`/eventos/${agenda.eventoId}`} className={botonSecundario}>
            Ver evento
          </Link>
          <Button onClick={() => setReprogramar(agenda)} disabled={liberada}>
            <Pencil />
            Reprogramar
          </Button>
        </EncabezadoPagina>
      </div>

      <Bloque>
        <dl className="grid gap-6 sm:grid-cols-3">
          {datos.map(({ nombre, valor, Icono }) => (
            <div key={nombre} className="flex gap-3">
              <Icono className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
              <div className="grid gap-1">
                <dt className="text-xs text-muted-foreground">{nombre}</dt>
                <dd className="text-base font-medium">{valor}</dd>
              </div>
            </div>
          ))}
        </dl>
      </Bloque>

      {eliminar.isError && <EstadoError error={eliminar.error} />}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="text-sm text-muted-foreground">
          Eliminar la programación deja libre el espacio.
        </p>
        <Button
          variant="destructive"
          disabled={eliminar.isPending || liberada}
          onClick={() => {
            if (window.confirm('¿Eliminar esta programación y liberar el espacio?')) {
              eliminar.mutate(agenda.idAgenda, { onSuccess: () => navigate('/agenda') })
            }
          }}
        >
          <Trash2 />
          Eliminar y liberar
        </Button>
      </div>

      <ReprogramarDialog agenda={reprogramar} onCerrar={() => setReprogramar(null)} />
    </div>
  )
}
