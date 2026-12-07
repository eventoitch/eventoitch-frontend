import { z } from 'zod'
import { http } from '@/shared/api'
import type { CategoriaForm } from '../schemas/categoriaSchema'
import { categoriaSchema, type Categoria } from '../types/categoria'

/** La descripcion vacia se manda como null: en ms-categorias es opcional. */
const cuerpoDe = ({ descripcion, ...datos }: CategoriaForm) => ({
  ...datos,
  descripcion: descripcion || null,
})

/** Categorias activas, ordenadas por nombre (GET /categorias). */
export async function listarCategorias(): Promise<Categoria[]> {
  const { data } = await http.get('/categorias')
  return z.array(categoriaSchema).parse(data)
}

/** Categorias con borrado logico (GET /categorias/eliminadas). */
export async function listarEliminadas(): Promise<Categoria[]> {
  const { data } = await http.get('/categorias/eliminadas')
  return z.array(categoriaSchema).parse(data)
}

/**
 * Registra una categoria (POST /categorias). Si ya existia una eliminada con ese nombre, ms-categorias
 * la reactiva con el mismo id en lugar de crear otra.
 */
export async function registrarCategoria(datos: CategoriaForm): Promise<Categoria> {
  const { data } = await http.post('/categorias', cuerpoDe(datos))
  return categoriaSchema.parse(data)
}

export async function actualizarCategoria(id: number, datos: CategoriaForm): Promise<Categoria> {
  const { data } = await http.put(`/categorias/${id}`, cuerpoDe(datos))
  return categoriaSchema.parse(data)
}

/** Borrado logico (estatus 0). El servicio responde un texto, no la categoria. */
export async function eliminarCategoria(id: number): Promise<void> {
  await http.delete(`/categorias/${id}`)
}
