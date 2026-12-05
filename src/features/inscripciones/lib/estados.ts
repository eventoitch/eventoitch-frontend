import type { EstadoInscripcion } from '../types/inscripcion'

/** Como se nombra y explica cada estado de inscripcion al usuario. */
export const ESTADOS: Record<EstadoInscripcion, { etiqueta: string; detalle: string }> = {
  INSCRITO: { etiqueta: 'Inscrito', detalle: 'Tienes un lugar en este evento.' },
  EN_LISTA_ESPERA: {
    etiqueta: 'En lista de espera',
    detalle: 'El cupo está lleno. Si se libera un lugar, pasarás a inscrito.',
  },
  PENDIENTE: {
    etiqueta: 'Pendiente de autorización',
    detalle: 'Un organizador debe autorizar tu solicitud.',
  },
  RECHAZADO: {
    etiqueta: 'Solicitud rechazada',
    detalle: 'El organizador no autorizó tu solicitud.',
  },
  CANCELADO: { etiqueta: 'Cancelada', detalle: 'Cancelaste esta inscripción.' },
}
