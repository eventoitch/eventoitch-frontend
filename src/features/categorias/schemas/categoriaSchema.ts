import { z } from 'zod'
import { textoRequerido } from '@/shared/lib/formularios'

/** Mismas reglas que CategoriaDto de ms-categorias (@NotBlank, @Size y @Pattern del color). */
export const categoriaFormSchema = z.object({
  nombre: textoRequerido(80),
  descripcion: z.string().trim().max(255, 'Usa máximo 255 caracteres.'),
  colorIdentificador: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Usa el formato hexadecimal #RRGGBB, por ejemplo #1E88E5.'),
})

export type CategoriaForm = z.infer<typeof categoriaFormSchema>
