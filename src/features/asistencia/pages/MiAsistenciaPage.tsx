import { useSesion } from '@/features/auth'
import { AsistenciaDeEstudiante } from '../components/asistencia-de-estudiante'

/** Asistencia propia del estudiante, tomada de su sesion. */
export function MiAsistenciaPage() {
  const sesion = useSesion()
  return sesion && <AsistenciaDeEstudiante estudianteId={sesion.usuarioId} />
}
