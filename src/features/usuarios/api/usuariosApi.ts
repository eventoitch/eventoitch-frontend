import { http } from '@/shared/api'
import type { PerfilForm } from '../schemas/perfilSchema'
import { usuarioSchema, type Usuario } from '../types/usuario'

/** Perfil del usuario dueño del token (GET /usuarios/me). */
export async function obtenerPerfil(): Promise<Usuario> {
  const { data } = await http.get('/usuarios/me')
  return usuarioSchema.parse(data)
}

/**
 * Edita nombre, apellidos y telefono propios (PATCH /usuarios/me). El telefono vacio no se envia:
 * ms-usuarios toma un campo ausente como "sin cambio".
 */
export async function actualizarPerfil({ telefono, ...datos }: PerfilForm): Promise<Usuario> {
  const { data } = await http.patch('/usuarios/me', telefono ? { ...datos, telefono } : datos)
  return usuarioSchema.parse(data)
}

/** Sube o reemplaza la fotografia (multipart, campo `archivo`). */
export async function subirFotografia(id: number, archivo: File): Promise<Usuario> {
  const cuerpo = new FormData()
  cuerpo.append('archivo', archivo)
  const { data } = await http.put(`/usuarios/${id}/fotografia`, cuerpo)
  return usuarioSchema.parse(data)
}

/** La fotografia pide token, asi que se descarga como Blob en lugar de usar la URL en un <img>. */
export async function descargarFotografia(id: number): Promise<Blob> {
  const { data } = await http.get<Blob>(`/usuarios/${id}/fotografia`, { responseType: 'blob' })
  return data
}
