import { z } from 'zod'
import { telefonoOpcional, textoRequerido } from '@/shared/lib/formularios'

/** Mismas reglas que PerfilUpdateRequest de ms-usuarios (PATCH /usuarios/me). */
export const perfilSchema = z.object({
  nombre: textoRequerido(100),
  apellidos: textoRequerido(150),
  telefono: telefonoOpcional,
})

export type PerfilForm = z.infer<typeof perfilSchema>

const TIPOS_FOTOGRAFIA = ['image/png', 'image/jpeg']
const MAXIMO_FOTOGRAFIA = 2 * 1024 * 1024

/**
 * Revisa la fotografia antes de subirla, con los mismos limites que ms-usuarios (PNG o JPEG,
 * maximo 2 MB). Devuelve el motivo del rechazo, o null si se puede subir.
 */
export function revisarFotografia(archivo: File): string | null {
  if (!TIPOS_FOTOGRAFIA.includes(archivo.type)) {
    return 'La fotografía debe ser una imagen PNG o JPEG.'
  }
  if (archivo.size > MAXIMO_FOTOGRAFIA) {
    return 'La fotografía debe pesar máximo 2 MB.'
  }
  return null
}
