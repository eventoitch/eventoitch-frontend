import { EstadoBadge, type Tono } from '@/shared/components/estado-badge'
import { ESTADOS } from '../lib/estados'
import type { EstadoInscripcion } from '../types/inscripcion'

const TONOS: Record<EstadoInscripcion, Tono> = {
  INSCRITO: 'bien',
  EN_LISTA_ESPERA: 'espera',
  PENDIENTE: 'espera',
  RECHAZADO: 'riesgo',
  CANCELADO: 'neutro',
}

export function EstadoInscripcionBadge({ estado }: { estado: EstadoInscripcion }) {
  return <EstadoBadge tono={TONOS[estado]}>{ESTADOS[estado].etiqueta}</EstadoBadge>
}
