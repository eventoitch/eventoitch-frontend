import { z } from 'zod'
import { telefonoOpcional, textoRequerido } from '@/shared/lib/formularios'

/**
 * Mismas reglas que RegistroRequest de ms-autenticacion, mas la confirmacion de contrasena.
 * El tipo de usuario no se pide: el autorregistro solo crea cuentas de estudiante.
 */
export const registroSchema = z
  .object({
    nombre: textoRequerido(100),
    apellidos: textoRequerido(150),
    numeroControl: textoRequerido(20),
    email: z.email('Escribe un correo válido.').max(150, 'Usa máximo 150 caracteres.'),
    telefono: telefonoOpcional,
    password: z.string().min(8, 'Usa al menos 8 caracteres.').max(72, 'Usa máximo 72 caracteres.'),
    confirmarPassword: z.string(),
  })
  .refine((datos) => datos.password === datos.confirmarPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmarPassword'],
  })

export type RegistroForm = z.infer<typeof registroSchema>
