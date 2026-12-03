import { useQuery } from '@tanstack/react-query'
import { Bloque } from '../../components/Diseno'
import { EstadoCarga, EstadoError, EstadoVacio } from '../../components/Estados'
import { fechaLegible } from '../../components/formato'
import { cn } from '@/lib/utils'
import { asistenciaDeEstudiante, type EventoEstudiante } from './api'
import { BarraAvance, Cumplimiento } from './Avance'

const SITUACION: Record<EventoEstudiante['dias'][number]['situacion'], [string, string]> = {
  PRESENTE: ['Presente', 'border-green-500/40 bg-green-500/10'],
  FALTA: ['Falta', 'border-red-500/40 bg-red-500/10'],
  PENDIENTE: ['Pendiente', 'border-dashed text-muted-foreground'],
}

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
    <ul aria-label="Asistencia del estudiante" className="flex flex-col gap-4">
      {consulta.data.map((e) => (
        <li key={e.inscripcionId}>
          <Bloque>
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">{e.titulo}</h2>
                  {e.ciclo && <p className="text-sm text-muted-foreground">Ciclo {e.ciclo}</p>}
                </div>
                <Cumplimiento {...e} />
              </div>
              <BarraAvance {...e} />
              <ul className="flex flex-wrap gap-2">
                {e.dias.map((d) => (
                  <li
                    key={d.fecha}
                    className={cn(
                      'rounded-md border px-3 py-1.5 text-xs',
                      SITUACION[d.situacion][1],
                    )}
                  >
                    {fechaLegible(d.fecha)} · <strong>{SITUACION[d.situacion][0]}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </Bloque>
        </li>
      ))}
    </ul>
  )
}
