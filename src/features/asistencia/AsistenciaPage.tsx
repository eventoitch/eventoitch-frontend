import { useSearchParams } from 'react-router'
import { ConsultaPorId } from '../../components/ConsultaPorId'
import { leerId } from '../../components/leerId'
import { AsistenciaDeEstudiante } from './AsistenciaDeEstudiante'
import { AsistenciaDeEvento } from './AsistenciaDeEvento'
import { RegistroAsistenciaForm } from './RegistroAsistenciaForm'

export function AsistenciaPage() {
  const [params, setParams] = useSearchParams()
  const eventoId = leerId(params.get('evento'))
  const estudianteId = leerId(params.get('estudiante'))
  const consultar = (clave: string, id: number) => {
    const nuevos = new URLSearchParams(params)
    nuevos.set(clave, String(id))
    setParams(nuevos)
  }

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Asistencia</h1>
      <ConsultaPorId
        etiqueta="Consultar evento (id)"
        valor={eventoId}
        onConsultar={(id) => consultar('evento', id)}
      />
      {eventoId && <AsistenciaDeEvento eventoId={eventoId} />}
      <ConsultaPorId
        etiqueta="Consultar estudiante (id)"
        valor={estudianteId}
        onConsultar={(id) => consultar('estudiante', id)}
      />
      {estudianteId && <AsistenciaDeEstudiante estudianteId={estudianteId} />}
      <RegistroAsistenciaForm key={eventoId} eventoId={eventoId} />
    </>
  )
}
