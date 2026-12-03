import { useQuery } from '@tanstack/react-query'
import { http } from '../../api/http'

/**
 * Catalogo de ms-categorias. El listado es publico (no pide token). En `dev:lectura` el proxy lo
 * reenvia a CATEGORIAS_URL (ver dev/eurekaLectura.ts).
 */
const SERVICIO = { baseURL: import.meta.env.VITE_API_URL ?? '' }
export const RUTA_CATEGORIAS = '/api/categorias'

export interface Categoria {
  id: number
  nombre: string
  descripcion: string | null
  colorIdentificador: string | null
  estatus: number
}

export const listarCategorias = async () =>
  (await http.get<Categoria[]>(RUTA_CATEGORIAS, SERVICIO)).data

/** Categorias activas, ordenadas por nombre. Se comparten entre formularios y detalle. */
export function useCategorias() {
  return useQuery({
    queryKey: ['categorias'],
    queryFn: listarCategorias,
    select: (datos) =>
      datos.filter((c) => c.estatus === 1).sort((a, b) => a.nombre.localeCompare(b.nombre)),
    staleTime: 5 * 60_000,
  })
}
