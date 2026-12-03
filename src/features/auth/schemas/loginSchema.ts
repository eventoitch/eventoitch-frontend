import { z } from 'zod'

export const loginSchema = z.object({
  username: z.email('Escribe un correo válido.'),
  password: z.string().min(1, 'Escribe tu contraseña.'),
})

export type LoginForm = z.infer<typeof loginSchema>
