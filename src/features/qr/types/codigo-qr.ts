import { z } from 'zod'

/**
 * CodigoQrResponse de ms-qr. `codigo` (el texto del QR) solo viene al generarlo; la imagen siempre.
 * Vence al terminar la programacion del evento a la que quedo ligado.
 */
export const codigoQrSchema = z.object({
  id: z.number(),
  inscripcionId: z.number(),
  agendaId: z.number(),
  qrImagenBase64: z.string(),
  fechaExpiracion: z.iso.datetime({ offset: true }),
  fueUsado: z.boolean(),
})

export type CodigoQr = z.infer<typeof codigoQrSchema>

/** A quien pertenece un codigo leido (POST /codigos-qr/consultas); `fechaUso` es null si no se ha usado. */
export const consultaCodigoSchema = z.object({
  codigoQrId: z.number(),
  inscripcionId: z.number(),
  estudianteId: z.number(),
  fechaUso: z.iso.datetime({ offset: true }).nullish(),
})

export type ConsultaCodigo = z.infer<typeof consultaCodigoSchema>
