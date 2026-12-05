import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { z } from 'zod'

/** Nota que explica el "*" de los campos obligatorios. */
export const NOTA_OBLIGATORIOS = 'Los campos con * son obligatorios.'

/** Texto obligatorio con largo maximo, igual que @NotBlank + @Size de los DTO del backend. */
export const textoRequerido = (maximo: number) =>
  z
    .string()
    .trim()
    .min(1, 'Este campo es obligatorio.')
    .max(maximo, `Usa máximo ${maximo} caracteres.`)

/** Telefono opcional: vacio o exactamente 10 digitos. */
export const telefonoOpcional = z.union([
  z.literal(''),
  z.string().regex(/^\d{10}$/, 'Escribe 10 dígitos, sin espacios.'),
])

/**
 * Muestra en cada campo del formulario el error que el servidor reporto para el (`detalles` del
 * formato de error comun). Ignora los campos que el formulario no tiene.
 */
export function marcarErroresDeCampo<T extends FieldValues>(
  campos: Record<string, string>,
  setError: UseFormSetError<T>,
  nombres: readonly Path<T>[],
) {
  for (const nombre of nombres) {
    const mensaje = campos[nombre]
    if (mensaje) {
      setError(nombre, { message: mensaje })
    }
  }
}
