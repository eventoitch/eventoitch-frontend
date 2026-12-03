import { useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { Bloque, EncabezadoPagina } from '../../components/Diseno'
import { EstadoCarga, EstadoError, EstadoVacio } from '../../components/Estados'
import { botonSecundario } from '../../components/estilos'
import { hora, rangoFechas } from '../../components/formato'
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

  const datos: [string, ReactNode][] = [
    ['ID de programación', agenda.idAgenda],
    ['Evento', agenda.tituloEvento ?? '—'],
    ['Espacio', agenda.nombreEspacio ?? `#${agenda.espacioId}`],
    ['Fecha de inicio', agenda.fechaInicio],
    ['Fecha final', agenda.fechaFin ?? agenda.fechaInicio],
    ['Hora de inicio', hora(agenda.horaInicio)],
    ['Hora final', hora(agenda.horaFin)],
    ['Horario', `${hora(agenda.horaInicio)} - ${hora(agenda.horaFin)}`],
  ]

  return (
    <>
      <Link
        to="/agenda"
        className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline"
      >
        <ArrowLeft className="size-4" />
        Volver a la agenda
      </Link>
      <EncabezadoPagina
        titulo={agenda.tituloEvento ?? `Programación ${agenda.idAgenda}`}
        descripcion={rangoFechas(agenda.fechaInicio, agenda.fechaFin)}
      >
        <span className="text-sm font-medium text-muted-foreground">
          {liberada ? 'Liberada' : `ID ${agenda.idAgenda}`}
        </span>
      </EncabezadoPagina>

      <dl className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {datos.map(([nombre, valor]) => (
          <div key={nombre} className="rounded-lg border bg-card p-4">
            <dt className="text-xs text-muted-foreground">{nombre}</dt>
            <dd className="font-medium">{valor}</dd>
          </div>
        ))}
      </dl>

      <Bloque
        titulo="Acciones"
        descripcion="Cambiar el espacio, la fecha o el horario, o liberar el espacio."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" onClick={() => setReprogramar(agenda)} disabled={liberada}>
            <Pencil />
            Reprogramar
          </Button>
          <Link to={`/eventos/${agenda.eventoId}`} className={botonSecundario}>
            Ver evento #{agenda.eventoId}
          </Link>
          <Button
            variant="destructive"
            disabled={eliminar.isPending || liberada}
            onClick={() => {
              if (window.confirm('¿Eliminar esta programación y liberar el espacio?')) {
                eliminar.mutate(agenda.idAgenda, {
                  onSuccess: () => navigate('/agenda'),
                })
              }
            }}
          >
            <Trash2 />
            Eliminar y liberar
          </Button>
        </div>
        {eliminar.isError && <EstadoError error={eliminar.error} />}
      </Bloque>

      <ReprogramarDialog agenda={reprogramar} onCerrar={() => setReprogramar(null)} />
    </>
  )
}
