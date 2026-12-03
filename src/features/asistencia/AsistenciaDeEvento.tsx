import { useQuery } from '@tanstack/react-query'
import { Falta, Metrica } from '../../components/Diseno'
import { EstadoCarga, EstadoError, EstadoVacio } from '../../components/Estados'
import { fechaLegible, hora } from '../../components/formato'
import { Tabla } from '../../components/Tabla'
import { inscritosDeEvento, resumenDeEvento } from './api'
import { BarraAvance, Cumplimiento } from './Avance'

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
        {resumen.isPending ? (
          <EstadoCarga />
        ) : resumen.isError ? (
          <EstadoError error={resumen.error} />
        ) : (
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <Metrica titulo="Asistentes" valor={resumen.data.totalAsistentes} />
            <Metrica titulo="Inscritos" valor={inscritos.data?.length ?? '—'} />
            <Metrica
              titulo="Cumplen el mínimo"
              valor={inscritos.data?.filter((i) => i.cumple).length ?? '—'}
            />
          </div>
        )}
      </section>
      <section aria-label="Inscritos" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold">Inscritos</h2>
          <Falta texto="falta agregar usuarios" />
        </div>
        {inscritos.isPending ? (
          <EstadoCarga />
        ) : inscritos.isError ? (
          <EstadoError error={inscritos.error} />
        ) : inscritos.data.length === 0 ? (
          <EstadoVacio mensaje="El evento no tiene inscritos" />
        ) : (
          <Tabla
            apilable
            etiqueta="Inscritos del evento"
            filas={inscritos.data}
            clave={(i) => i.id}
            columnas={[
              {
                titulo: 'Estudiante',
                celda: (i) => (
                  <div>
                    <p className="font-medium">#{i.estudianteId}</p>
                    <p className="text-xs text-muted-foreground">Inscripción {i.id}</p>
                  </div>
                ),
              },
              { titulo: 'Avance', celda: (i) => <BarraAvance {...i} /> },
              { titulo: 'Resultado', celda: (i) => <Cumplimiento {...i} /> },
              {
                titulo: 'Días registrados',
                celda: (i) =>
                  i.registros.length === 0 ? (
                    <span className="text-muted-foreground">Ninguno</span>
                  ) : (
                    <ul className="grid gap-1 text-sm">
                      {i.registros.map((r) => (
                        <li key={r.fecha}>
                          {fechaLegible(r.fecha)}, {hora(r.horaEntrada)}{' '}
                          <span className="text-xs text-muted-foreground">
                            {r.metodo === 'QR' ? 'QR' : 'Manual'}
                          </span>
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
