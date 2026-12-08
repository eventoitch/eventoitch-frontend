import { z } from 'zod'
import { http } from '@/shared/api'

const notificacionSchema = z.object({
  id: z.number(),
  titulo: z.string(),
  mensaje: z.string(),
  fechaEnvio: z.string().nullish(),
  leido: z.boolean().nullish(),
})

export type Notificacion = z.infer<typeof notificacionSchema>

/** Tipo SISTEMA de ms-notificaciones: aviso dentro de la app, sin correo. */
const TIPO_SISTEMA = 1

/** Bandeja del usuario. Cuando no hay avisos el servicio responde {mensaje} en vez de una lista. */
export async function bandejaDe(usuarioId: number): Promise<Notificacion[]> {
  const { data } = await http.get(`/notificaciones/usuario/${usuarioId}`)
  return Array.isArray(data) ? z.array(notificacionSchema).parse(data) : []
}

export async function marcarLeida(id: number): Promise<void> {
  await http.patch(`/notificaciones/${id}/leido`, { leido: true })
}

/** El aviso se crea y despues se envia: solo los enviados llegan a la bandeja. */
export async function enviarAviso(idUsuario: number, titulo: string, mensaje: string) {
  const { data } = await http.post('/notificaciones', {
    idUsuario,
    titulo,
    mensaje,
    idTipo: TIPO_SISTEMA,
  })
  await http.post(`/notificaciones/${notificacionSchema.parse(data).id}/enviar`)
}
