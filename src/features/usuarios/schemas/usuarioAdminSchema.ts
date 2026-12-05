import { z } from 'zod'
import { ROLES } from '@/features/auth'
import { telefonoOpcional, textoRequerido } from '@/shared/lib/formularios'

/** Mismas reglas que UsuarioRequest de ms-usuarios (alta y edicion por el administrador). */
export const usuarioAdminSchema = z.object({
  nombre: textoRequerido(100),
  apellidos: textoRequerido(150),
  numeroControl: textoRequerido(20),
  email: z.email('Escribe un correo válido.').max(150, 'Usa máximo 150 caracteres.'),
  telefono: telefonoOpcional,
  tipoUsuario: z.enum(ROLES),
})

export type UsuarioAdminForm = z.infer<typeof usuarioAdminSchema>

/** Contrasena que asigna el administrador (CredencialRequest de ms-autenticacion: 8 a 72). */
export const contrasenaSchema = z
  .object({
    password: z.string().min(8, 'Usa al menos 8 caracteres.').max(72, 'Usa máximo 72 caracteres.'),
    confirmarPassword: z.string(),
  })
  .refine((datos) => datos.password === datos.confirmarPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmarPassword'],
  })

export type ContrasenaForm = z.infer<typeof contrasenaSchema>

/** Alta: datos del usuario mas su contrasena inicial, para que pueda entrar de inmediato. */
export const altaUsuarioSchema = usuarioAdminSchema.and(contrasenaSchema)

export type AltaUsuarioForm = z.infer<typeof altaUsuarioSchema>
