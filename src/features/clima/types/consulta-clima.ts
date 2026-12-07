import { z } from 'zod'

/** ConsultaClimaResponse de ms-clima, con lo que usa el front. */
export const consultaClimaSchema = z.object({
  id: z.number(),
  eventoId: z.number(),
  fechaEvento: z.iso.date(),
  horaInicio: z.string(),
  horaFin: z.string(),
  temperatura: z.number(),
  probabilidadLluvia: z.number(),
  condicionClimatica: z.string(),
  velocidadViento: z.number(),
  fechaConsulta: z.string(),
  alertaRiesgo: z.boolean(),
  motivosRiesgo: z.array(z.string()),
})

export type ConsultaClima = z.infer<typeof consultaClimaSchema>

/** ConsultaClimaRequest sin ubicacion: ms-clima usa la del instituto. */
export interface SolicitudClima {
  eventoId: number
  fecha: string
  horaInicio: string
  horaFin: string
  esAlAireLibre: boolean
}
