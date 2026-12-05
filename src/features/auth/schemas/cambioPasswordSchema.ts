import { z } from 'zod'

/**
 * Mismas reglas que CambioPasswordRequest de ms-autenticacion (8 a 72 caracteres), mas la
 * confirmacion y que la nueva sea distinta de la actual.
 */
export const cambioPasswordSchema = z
  .object({
    passwordActual: z.string().min(1, 'Escribe tu contraseña actual.'),
    passwordNueva: z
      .string()
      .min(8, 'Usa al menos 8 caracteres.')
      .max(72, 'Usa máximo 72 caracteres.'),
    confirmarPassword: z.string(),
  })
  .refine((datos) => datos.passwordNueva === datos.confirmarPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmarPassword'],
  })
  .refine((datos) => !datos.passwordActual || datos.passwordNueva !== datos.passwordActual, {
    message: 'Usa una contraseña distinta de la actual.',
    path: ['passwordNueva'],
  })

export type CambioPasswordForm = z.infer<typeof cambioPasswordSchema>
