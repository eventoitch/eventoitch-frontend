import { useQuery } from '@tanstack/react-query'
import { obtenerUsuario } from '../api/usuariosApi'

/**
 * Datos de un usuario por id, para mostrar su nombre en listados de otras features. Se guardan en
 * cache un buen rato y no se reintentan: si el rol no puede consultarlo, se muestra el id.
 */
export function useUsuario(id: number) {
  return useQuery({
    queryKey: ['usuarios', 'id', id],
    queryFn: () => obtenerUsuario(id),
    staleTime: 5 * 60_000,
    retry: false,
  })
}
