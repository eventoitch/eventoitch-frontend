import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { guardarEspacio, listarEspacios, type DatosEspacio } from '../api/espaciosApi'

export function useEspacios() {
  return useQuery({ queryKey: ['espacios'], queryFn: listarEspacios, retry: false })
}

export function useGuardarEspacio(id?: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (datos: DatosEspacio) => guardarEspacio(datos, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['espacios'] }),
  })
}
