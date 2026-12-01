import { useQuery } from '@tanstack/react-query'
import { EstadoCarga, EstadoError, EstadoVacio } from '../../components/Estados'
import { Tabla } from '../../components/Tabla'
import { asistenciaDeEstudiante } from './api'

export function AsistenciaDeEstudiante({ estudianteId }: { estudianteId: number }) {
  const consulta = useQuery({
    queryKey: ['asistencia', 'estudiante', estudianteId],
    queryFn: () => asistenciaDeEstudiante(estudianteId),
  })

  if (consulta.isPending) return <EstadoCarga />
  if (consulta.isError) return <EstadoError error={consulta.error} />
  if (consulta.data.length === 0) {
    return <EstadoVacio mensaje="El estudiante no está inscrito en ningún evento" />
  }

  return (
    <Tabla
      etiqueta="Asistencia del estudiante"
      filas={consulta.data}
      clave={(e) => e.inscripcionId}
      columnas={[
        { titulo: 'Evento', celda: (e) => e.titulo },
        { titulo: 'Ciclo', celda: (e) => e.ciclo ?? '—' },
        { titulo: 'Días', celda: (e) => `${e.diasAsistidos} de ${e.diasDelEvento}` },
        { titulo: 'Avance', celda: (e) => `${e.porcentaje}% (mínimo ${e.porcentajeMinimo}%)` },
        {
          titulo: 'Cumple',
          celda: (e) => `${e.cumple ? 'Sí' : 'No'}${e.definitivo ? '' : ' (parcial)'}`,
        },
        {
          titulo: 'Detalle por día',
          celda: (e) => (
            <ul>
              {e.dias.map((d) => (
                <li key={d.fecha}>
                  {d.fecha}: {d.situacion}
                </li>
              ))}
            </ul>
          ),
        },
      ]}
    />
  )
}
