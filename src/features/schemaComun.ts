import { z } from 'zod'

/** Los inputs entregan texto: estas piezas validan y convierten al tipo que espera la API. */
export const enteroPositivo = z
  .string()
  .trim()
  .regex(/^[1-9]\d*$/, 'Escribe un número entero mayor a 0')
  .transform(Number)

export const enteroPositivoOpcional = z
  .string()
  .trim()
  .regex(/^([1-9]\d*)?$/, 'Escribe un número entero mayor a 0')
  .transform((v) => (v ? Number(v) : undefined))

export const fecha = z.iso.date('Escribe una fecha válida (AAAA-MM-DD)')
export const fechaOpcional = z.union([z.literal(''), fecha]).transform((v) => v || undefined)

export const horaTexto = z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Escribe una hora válida')
