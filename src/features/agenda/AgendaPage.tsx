import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { ConsultaPorId } from '../../components/ConsultaPorId'
import { EstadoCarga, EstadoError, EstadoVacio } from '../../components/Estados'
import { botonSecundario } from '../../components/estilos'
import { hora, rangoFechas } from '../../components/formato'
import { leerId } from '../../components/leerId'
import { Tabla } from '../../components/Tabla'
import { agendaDeEvento, eliminarAgenda } from './api'
import { ReservaForm } from './ReservaForm'
import { TituloForm } from './TituloForm'
import { useMutacionAgenda } from './useMutacionAgenda'

export function AgendaPage() {
  const [params, setParams] = useSearchParams()
  const eventoId = leerId(params.get('evento'))

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Agenda</h1>
      <ConsultaPorId
        etiqueta="Ver agenda del evento (id)"
        valor={eventoId}
        onConsultar={(id) => setParams({ evento: String(id) })}
      />
      {eventoId ? (
        <AgendaDeEvento key={eventoId} eventoId={eventoId} />
      ) : (
        <EstadoVacio mensaje="Escribe el id de un evento para ver su agenda" />
      )}
      <ReservaForm key={`reserva-${eventoId}`} eventoId={eventoId} />
      <section aria-label="Agenda de una persona">
        <h2 className="text-lg font-semibold">Agenda de una persona</h2>
        <p className="text-sm text-muted-foreground">
          Pendiente: el servicio de Agenda todavía no permite consultar por persona.
        </p>
      </section>
    </>
  )
}

function AgendaDeEvento({ eventoId }: { eventoId: number }) {
  const consulta = useQuery({
    queryKey: ['agenda', 'evento', eventoId],
    queryFn: () => agendaDeEvento(eventoId),
  })
  const eliminar = useMutacionAgenda(eliminarAgenda)

  if (consulta.isPending) return <EstadoCarga />
  if (consulta.isError) return <EstadoError error={consulta.error} />
  if (consulta.data.length === 0) return <EstadoVacio mensaje="El evento no tiene agenda" />

  return (
    <>
      {eliminar.isError && <EstadoError error={eliminar.error} />}
      <Tabla
        etiqueta="Agenda del evento"
        filas={consulta.data}
        clave={(a) => a.idAgenda}
        columnas={[
          { titulo: 'Evento', celda: (a) => a.tituloEvento ?? '—' },
          { titulo: 'Espacio', celda: (a) => a.nombreEspacio ?? a.espacioId },
          { titulo: 'Fechas', celda: (a) => rangoFechas(a.fechaInicio, a.fechaFin) },
          { titulo: 'Horario', celda: (a) => `${hora(a.horaInicio)} - ${hora(a.horaFin)}` },
          {
            titulo: 'Acciones',
            celda: (a) => (
              <button
                type="button"
                className={botonSecundario}
                aria-label={`Eliminar reserva ${a.idAgenda}`}
                disabled={eliminar.isPending}
                onClick={() => {
                  if (window.confirm('¿Eliminar esta reserva y liberar el espacio?')) {
                    eliminar.mutate(a.idAgenda)
                  }
                }}
              >
                Eliminar
              </button>
            ),
          },
        ]}
      />
      <TituloForm eventoId={eventoId} />
    </>
  )
}
