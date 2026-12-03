import { z } from 'zod'

const obligatorio = (maximo: number) =>
  z.string().trim().min(1, 'Campo obligatorio').max(maximo, `Máximo ${maximo} caracteres`)

export const credencialesSchema = z.object({
  username: z.string().trim().min(1, 'Escribe tu correo'),
  password: z.string().min(1, 'Escribe tu contraseña'),
})

/** Mismas reglas que RegistroRequest de ms-autenticacion. Solo estos tipos admiten autorregistro. */
export const registroSchema = z.object({
  nombre: obligatorio(100),
  apellidos: obligatorio(150),
  numeroControl: obligatorio(20),
  email: z.string().trim().max(150, 'Máximo 150 caracteres').pipe(z.email('Correo no válido')),
  telefono: z
    .string()
    .trim()
    .regex(/^(\d{10})?$/, 'Debe tener 10 dígitos')
    .transform((valor) => valor || undefined),
  tipoUsuario: z.enum(['ESTUDIANTE', 'INVITADO']),
  password: z.string().min(8, 'Mínimo 8 caracteres').max(72, 'Máximo 72 caracteres'),
})

export type Credenciales = z.output<typeof credencialesSchema>
export type Registro = z.output<typeof registroSchema>
