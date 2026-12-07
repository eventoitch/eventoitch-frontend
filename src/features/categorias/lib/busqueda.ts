import type { Categoria } from '../types/categoria'

const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

/**
 * Filtra por nombre o descripcion, sin distinguir mayusculas ni acentos. El catalogo es corto, asi que
 * se filtra en el cliente; GET /categorias/nombre/{nombre} solo encuentra el nombre exacto.
 */
export function filtrarCategorias(categorias: Categoria[], texto: string): Categoria[] {
  const buscado = normalizar(texto)
  if (!buscado) return categorias
  return categorias.filter((c) =>
    [c.nombre, c.descripcion ?? ''].some((campo) => normalizar(campo).includes(buscado)),
  )
}
