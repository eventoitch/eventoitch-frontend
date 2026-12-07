import { z } from 'zod'

/** Tipo de constancia que decide ms-constancias segun el tipoUsuario; no lo elige quien la pide. */
export const PLANTILLAS = ['PARTICIPACION', 'PONENTE', 'RECONOCIMIENTO'] as const

export type Plantilla = (typeof PLANTILLAS)[number]

/** ConstanciaDto de ms-constancias. `estatus` 1 vigente, 0 revocada. */
export const constanciaSchema = z.object({
  id: z.number(),
  eventoId: z.number(),
  estudianteId: z.number(),
  folioUnico: z.string(),
  fechaEmision: z.string().nullable(),
  plantillaUsada: z.enum(PLANTILLAS),
  /** Solo aplica a PARTICIPACION. */
  porcentajeAsistencia: z.number().nullable(),
  urlDocumentoPDF: z.string().nullable(),
  estatus: z.number().nullable(),
})

export type Constancia = z.infer<typeof constanciaSchema>
