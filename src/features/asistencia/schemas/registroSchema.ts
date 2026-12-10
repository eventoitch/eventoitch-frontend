/**
 * AsistenciaRequestDTO para el dia en curso (la fecha la pone el servidor). Con QR se manda el texto leido
 * del codigo; ms-asistencia lo valida en ms-qr y comprueba que sea de esa inscripcion.
 */
export type RegistroAsistencia =
  | { inscripcionId: number; metodoValidacion: 'MANUAL' }
  | { inscripcionId: number; metodoValidacion: 'QR'; codigoHash: string }
