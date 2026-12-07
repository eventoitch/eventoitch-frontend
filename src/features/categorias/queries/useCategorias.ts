import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  actualizarCategoria,
  eliminarCategoria,
  listarCategorias,
  listarEliminadas,
  registrarCategoria,
} from '../api/categoriasApi'
import type { CategoriaForm } from '../schemas/categoriaSchema'

const CATEGORIAS = ['categorias'] as const

/** Activas o eliminadas, segun la vista elegida. */
export function useCategorias(eliminadas: boolean) {
  return useQuery({
    queryKey: [...CATEGORIAS, eliminadas ? 'eliminadas' : 'activas'],
    queryFn: eliminadas ? listarEliminadas : listarCategorias,
  })
}

/** Cualquier cambio mueve categorias entre activas y eliminadas: se recargan las dos listas. */
function useRecargar() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: CATEGORIAS })
}

/** Alta y reactivacion usan el mismo POST: el servicio reactiva si el nombre ya existia. */
export function useRegistrarCategoria() {
  const recargar = useRecargar()
  return useMutation({ mutationFn: registrarCategoria, onSuccess: recargar })
}

export function useActualizarCategoria(id: number) {
  const recargar = useRecargar()
  return useMutation({
    mutationFn: (datos: CategoriaForm) => actualizarCategoria(id, datos),
    onSuccess: recargar,
  })
}

export function useEliminarCategoria() {
  const recargar = useRecargar()
  return useMutation({ mutationFn: eliminarCategoria, onSuccess: recargar })
}
