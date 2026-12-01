import { useQuery } from '@tanstack/react-query'
import { EstadoCarga, EstadoError, EstadoVacio } from '../../components/Estados'
import { hora } from '../../components/formato'
import { Tabla } from '../../components/Tabla'
import { inscritosDeEvento, resumenDeEvento } from './api'

export function AsistenciaDeEvento({ eventoId }: { eventoId: number }) {
  const resumen = useQuery({
    queryKey: ['asistencia', 'resumen', eventoId],
    queryFn: () => resumenDeEvento(eventoId),
  })
  const inscritos = useQuery({
    queryKey: ['asistencia', 'inscritos', eventoId],
    queryFn: () => inscritosDeEvento(eventoId),
  })

  return (
    <>
      <section aria-label="Resumen del evento">
        <h2 className="text-lg font-semibold">Resumen</h2>
        {resumen.isPending ? (
          <EstadoCarga />
        ) : resumen.isError ? (
          <EstadoError error={resumen.error} />
        ) : (
          <p>Asistentes: {resumen.data.totalAsistentes}</p>
        )}
      </section>
      <section aria-label="Inscritos">
        <h2 className="text-lg font-semibold">Inscritos</h2>
        {inscritos.isPending ? (
          <EstadoCarga />
        ) : inscritos.isError ? (
          <EstadoError error={inscritos.error} />
        ) : inscritos.data.length === 0 ? (
          <EstadoVacio mensaje="El evento no tiene inscritos" />
        ) : (
          <Tabla
            etiqueta="Inscritos del evento"
            filas={inscritos.data}
            clave={(i) => i.id}
            columnas={[
              { titulo: 'Inscripción', celda: (i) => i.id },
              { titulo: 'Estudiante', celda: (i) => i.estudianteId },
              { titulo: 'Días', celda: (i) => `${i.diasAsistidos} de ${i.diasDelEvento}` },
              {
                titulo: 'Avance',
                celda: (i) => `${i.porcentaje}% (mínimo ${i.porcentajeMinimo}%)`,
              },
              {
                titulo: 'Cumple',
                celda: (i) => `${i.cumple ? 'Sí' : 'No'}${i.definitivo ? '' : ' (parcial)'}`,
              },
              {
                titulo: 'Asistencias por día',
                celda: (i) =>
                  i.registros.length === 0 ? (
                    '—'
                  ) : (
                    <ul>
                      {i.registros.map((r) => (
                        <li key={r.fecha}>
                          {r.fecha} {hora(r.horaEntrada)} ({r.metodo})
                        </li>
                      ))}
                    </ul>
                  ),
              },
            ]}
          />
        )}
      </section>
    </>
  )
}
