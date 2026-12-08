import { z } from 'zod'
import { http } from '@/shared/api'

const reporteSchema = z.object({
  id: z.number(),
  tipoReporte: z.string().nullish(),
  parametrosFiltro: z.object({ idEvento: z.number().nullish() }).nullish(),
  fechaGeneracion: z.string(),
})

export type Reporte = z.infer<typeof reporteSchema>

export async function listarReportes(): Promise<Reporte[]> {
  const { data } = await http.get('/reportes')
  return z.array(reporteSchema).parse(data)
}

/** ms-reportes consulta eventos, inscripciones y asistencia con el token y devuelve el PDF. */
export async function generarReporte(eventoId: number): Promise<Blob> {
  const { data } = await http.post<Blob>(`/reportes/evento/${eventoId}/pdf`, undefined, {
    responseType: 'blob',
    timeout: 120_000,
  })
  return data
}

export async function descargarReporte(id: number): Promise<Blob> {
  const { data } = await http.get<Blob>(`/reportes/${id}/pdf`, { responseType: 'blob' })
  return data
}
