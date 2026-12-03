import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { EncabezadoPagina, EstadoBadge } from '../../components/Diseno'
import { EstadoCarga, EstadoError, EstadoVacio } from '../../components/Estados'
import { botonSecundario } from '../../components/estilos'
import { hora, rangoFechas } from '../../components/formato'
import { Tabla } from '../../components/Tabla'
import { gestiona } from '../../roles/roles'
import { useRol } from '../../roles/useRol'
import { estadoVisible } from './vencimiento'
import { useCategorias } from '../categorias/api'
import { nombreCompleto, useUsuarios } from '../usuarios/api'
import {
  finalizarEvento,
  marcarEnRiesgo,
  obtenerEvento,
  type Evento,
  type ProgramacionEvento,
} from './api'
import { DecisionForm } from './DecisionForm'
import { EditarEventoForm } from './EditarEventoForm'
import { ProgramacionForm } from './ProgramacionForm'
import { useMutacionEvento } from './useMutacionEvento'

export function EventoDetallePage() {
  const id = Number(useParams().id)
  const valido = Number.isInteger(id) && id > 0
  const consulta = useQuery({
    queryKey: ['eventos', 'detalle', id],
    queryFn: () => obtenerEvento(id),
    enabled: valido,
  })

  if (!valido) return <EstadoVacio mensaje="Evento no encontrado" />
  if (consulta.isPending) return <EstadoCarga />
  if (consulta.isError) return <EstadoError error={consulta.error} />
  // La key reinicia los formularios al cambiar de evento.
  return <Detalle key={id} evento={consulta.data} />
}

function Detalle({ evento }: { evento: Evento }) {
  const enRiesgo = useMutacionEvento(() => marcarEnRiesgo(evento.idEvento))
  const finalizar = useMutacionEvento(() => finalizarEvento(evento.idEvento))
  const categorias = useCategorias()
  const usuarios = useUsuarios()
  // El servidor rechaza cambios a eventos cancelados o finalizados.
  const estado = estadoVisible(evento)
  const gestionar = gestiona(useRol().rol)
  const modificable = gestionar && estado !== 'CANCELADO' && estado !== 'FINALIZADO'
  const datos = [
    ['ID', evento.idEvento],
    ['Ciclo', evento.ciclo ?? '—'],
    [
      'Categoría',
      categorias.data?.find((c) => c.id === evento.categoriaId)?.nombre ?? evento.categoriaId,
    ],
    [
      'Organizador',
      usuarios.data?.get(evento.organizadorId)
        ? nombreCompleto(usuarios.data.get(evento.organizadorId)!)
        : evento.organizadorId,
    ],
    ['Cupo máximo', evento.cupoMaximo],
    ['Al aire libre', evento.esAlAireLibre ? 'Sí' : 'No'],
    [
      'Asistencia mínima',
      evento.porcentajeAsistenciaMinimo ? `${evento.porcentajeAsistenciaMinimo}%` : 'Automática',
    ],
  ]

  return (
    <>
      <EncabezadoPagina titulo={evento.titulo} descripcion={evento.descripcion || undefined}>
        <span className="text-sm font-medium text-muted-foreground">ID {evento.idEvento}</span>
        <EstadoBadge estado={estado} />
      </EncabezadoPagina>
      <dl className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {datos.map(([nombre, valor]) => (
          <div key={nombre} className="rounded-lg border bg-card p-4">
            <dt className="text-xs text-muted-foreground">{nombre}</dt>
            <dd className="font-medium">{valor}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mb-3 text-lg font-semibold">Programaciones</h2>
      {evento.agendas === null ? (
        <p role="alert">No se pudo consultar la agenda del evento</p>
      ) : evento.agendas.length === 0 ? (
        <EstadoVacio mensaje="Sin programaciones" />
      ) : (
        <Tabla
          etiqueta="Programaciones"
          filas={evento.agendas}
          clave={(a) => a.idAgenda}
          columnas={[
            { titulo: 'Espacio', celda: (a) => a.nombreEspacio ?? a.espacioId },
            { titulo: 'Fechas', celda: (a) => rangoFechas(a.fechaInicio, a.fechaFin) },
            { titulo: 'Horario', celda: (a) => `${hora(a.horaInicio)} - ${hora(a.horaFin)}` },
            // Cambiar espacio, fecha u horario de una programacion: se hace en la agenda.
            ...(gestionar
              ? [
                  {
                    titulo: 'Agenda',
                    celda: (a: ProgramacionEvento) => (
                      <Link
                        to={`/agenda/${a.idAgenda}`}
                        className={botonSecundario}
                        aria-label={`Cambiar fecha de la programación ${a.idAgenda}`}
                      >
                        Cambiar fecha
                      </Link>
                    ),
                  },
                ]
              : []),
          ]}
        />
      )}

      {modificable && (
        <>
          <div className="flex gap-3">
            <button
              type="button"
              className={botonSecundario}
              disabled={enRiesgo.isPending || evento.estado === 'EN_RIESGO'}
              onClick={() => enRiesgo.mutate(undefined)}
            >
              Marcar en riesgo
            </button>
            <button
              type="button"
              className={botonSecundario}
              disabled={finalizar.isPending}
              onClick={() => {
                if (window.confirm('¿Finalizar el evento? Después no se podrá modificar.')) {
                  finalizar.mutate(undefined)
                }
              }}
            >
              Finalizar evento
            </button>
          </div>
          {enRiesgo.isError && <EstadoError error={enRiesgo.error} />}
          {finalizar.isError && <EstadoError error={finalizar.error} />}
          <EditarEventoForm evento={evento} />
          <ProgramacionForm idEvento={evento.idEvento} />
          <DecisionForm evento={evento} />
        </>
      )}
    </>
  )
}
