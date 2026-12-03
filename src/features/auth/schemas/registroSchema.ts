import { z } from 'zod'

const requerido = (maximo: number) =>
  z
    .string()
    .trim()
    .min(1, 'Este campo es obligatorio.')
    .max(maximo, `Usa máximo ${maximo} caracteres.`)

/**
 * Mismas reglas que RegistroRequest de ms-autenticacion, mas la confirmacion de contrasena.
 * El tipo de usuario no se pide: el autorregistro solo crea cuentas de estudiante.
 */
export const registroSchema = z
  .object({
    nombre: requerido(100),
    apellidos: requerido(150),
    numeroControl: requerido(20),
    email: z.email('Escribe un correo válido.').max(150, 'Usa máximo 150 caracteres.'),
    telefono: z.union([
      z.literal(''),
      z.string().regex(/^\d{10}$/, 'Escribe 10 dígitos, sin espacios.'),
    ]),
    password: z.string().min(8, 'Usa al menos 8 caracteres.').max(72, 'Usa máximo 72 caracteres.'),
    confirmarPassword: z.string(),
  })
  .refine((datos) => datos.password === datos.confirmarPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmarPassword'],
  })

export type RegistroForm = z.infer<typeof registroSchema>
