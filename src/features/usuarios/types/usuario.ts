import { z } from 'zod'
import { ROLES } from '@/features/auth'

/** UsuarioResponse de ms-usuarios; se valida al llegar para que la app confie en su forma. */
export const usuarioSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  apellidos: z.string(),
  numeroControl: z.string(),
  email: z.string(),
  telefono: z.string().nullable(),
  fotografia: z.string().nullable(),
  tipoUsuario: z.enum(ROLES),
})

export type Usuario = z.infer<typeof usuarioSchema>
