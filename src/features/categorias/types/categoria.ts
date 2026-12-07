import { z } from 'zod'

/** CategoriaDto de ms-categorias. `estatus` 1 activa, 0 eliminada (borrado logico). */
export const categoriaSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  descripcion: z.string().nullable(),
  colorIdentificador: z.string(),
  estatus: z.number().nullable(),
})

export type Categoria = z.infer<typeof categoriaSchema>
