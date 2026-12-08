import { z } from 'zod'
import { http } from '@/shared/api'

/** EspacioDto de ms-espacios, con lo que usa el front. */
const espacioSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  idTipo: z.number().nullish(),
  tipo: z.string().nullish(),
  idEstado: z.number().nullish(),
  capacidad: z.number().nullish(),
  esAlAireLibre: z.boolean().nullish(),
  ubicacionFisica: z.string().nullish(),
  estado: z.string().nullish(),
  permiteReservas: z.boolean().nullish(),
})

export type Espacio = z.infer<typeof espacioSchema>

export async function listarEspacios(): Promise<Espacio[]> {
  const { data } = await http.get('/espacios')
  // Sin registros el servicio responde un objeto con un mensaje en lugar de una lista.
  return Array.isArray(data) ? z.array(espacioSchema).parse(data) : []
}

/** EspacioRequestDto: lo que piden POST y PUT. */
export interface DatosEspacio {
  nombre: string
  idTipo: number
  capacidad: number
  esAlAireLibre: boolean
  ubicacionFisica: string
  idEstado: number
}

/** Sin id es un alta (POST); con id, la edicion (PUT). */
export async function guardarEspacio(datos: DatosEspacio, id?: number): Promise<void> {
  await (id ? http.put(`/espacios/${id}`, datos) : http.post('/espacios', datos))
}
