import { useSearchParams } from 'react-router'
import { Bloque, EncabezadoPagina } from '../../components/Diseno'
import { ConsultaPorId } from '../../components/ConsultaPorId'
import { leerId } from '../../components/leerId'
import { registraAsistencia } from '../../roles/roles'
import { useRol } from '../../roles/useRol'
import { AsistenciaDeEstudiante } from './AsistenciaDeEstudiante'
import { AsistenciaDeEvento } from './AsistenciaDeEvento'
import { EventosDeHoy } from './EventosDeHoy'
import { RegistrosDeEvento } from './RegistrosDeEvento'
import { RegistroAsistenciaForm } from './RegistroAsistenciaForm'

export function AsistenciaPage() {
  // Docente, organizador y administrador registran; el estudiante no entra a esta pantalla.
  const registra = registraAsistencia(useRol().rol)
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
      <EncabezadoPagina
        titulo="Asistencia"
        descripcion="Registra la asistencia del día de cada evento y consulta el avance de los asistentes."
      />

      {registra && (
        <div className="mb-6">
          <EventosDeHoy />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <Bloque titulo="Por evento" descripcion="Asistentes e inscritos de un evento.">
            <ConsultaPorId
              etiqueta="Consultar evento (id)"
              valor={eventoId}
              onConsultar={(id) => consultar('evento', id)}
            />
          </Bloque>
          {eventoId && (
            <>
              <RegistrosDeEvento eventoId={eventoId} />
              <AsistenciaDeEvento eventoId={eventoId} />
            </>
          )}
        </div>
        <div className="flex flex-col gap-6">
          <Bloque titulo="Por estudiante" descripcion="Avance de un estudiante en sus eventos.">
            <ConsultaPorId
              etiqueta="Consultar estudiante (id)"
              valor={estudianteId}
              onConsultar={(id) => consultar('estudiante', id)}
            />
          </Bloque>
          {estudianteId && <AsistenciaDeEstudiante estudianteId={estudianteId} />}
        </div>
      </div>

      {registra && (
        <div id="registro-asistencia">
          <Bloque>
            <RegistroAsistenciaForm key={eventoId} eventoId={eventoId} />
          </Bloque>
        </div>
      )}
    </>
  )
}
