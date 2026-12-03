import { useSearchParams } from 'react-router'
import { ClipboardCheck } from 'lucide-react'
import { Bloque, EncabezadoPagina } from '../../components/Diseno'
import { ConsultaPorId } from '../../components/ConsultaPorId'
import { leerId } from '../../components/leerId'
import { Button } from '@/components/ui/button'
import { gestiona } from '../../roles/roles'
import { useRol } from '../../roles/useRol'
import { AsistenciaDeEstudiante } from './AsistenciaDeEstudiante'
import { AsistenciaDeEvento } from './AsistenciaDeEvento'
import { RegistrosDeEvento } from './RegistrosDeEvento'
import { RegistroAsistenciaForm } from './RegistroAsistenciaForm'

export function AsistenciaPage() {
  // El docente solo consulta; registrar o corregir asistencia es del organizador y el admin.
  const registra = gestiona(useRol().rol)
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
        descripcion="Registro y control de asistentes por evento."
      >
        {registra && (
          <Button
            onClick={() =>
              document.getElementById('registro-asistencia')?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            <ClipboardCheck />
            Registrar asistencia
          </Button>
        )}
      </EncabezadoPagina>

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
