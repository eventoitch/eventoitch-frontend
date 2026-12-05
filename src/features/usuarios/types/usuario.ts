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
  /** 1 activo, 0 dado de baja. */
  estado: z.number().optional(),
})

export type Usuario = z.infer<typeof usuarioSchema>

/** Pagina de usuarios de GET /usuarios (Spring Data, serializacion VIA_DTO). */
export const paginaUsuariosSchema = z.object({
  content: z.array(usuarioSchema),
  page: z.object({
    size: z.number(),
    number: z.number(),
    totalElements: z.number(),
    totalPages: z.number(),
  }),
})

export type PaginaUsuarios = z.infer<typeof paginaUsuariosSchema>
