import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { buscarEventos, decidirEvento, obtenerEvento, type DecisionEvento } from '../api/eventosApi'

export function useEventos() {
  return useQuery({ queryKey: ['eventos'], queryFn: buscarEventos })
}

export function useEvento(id: number) {
  return useQuery({ queryKey: ['eventos', id], queryFn: () => obtenerEvento(id) })
}

/** Al decidir cambia el estado del evento (y quiza sus fechas): se vuelven a pedir los eventos. */
export function useDecidirEvento(idEvento: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (decision: DecisionEvento) => decidirEvento(idEvento, decision),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['eventos'] }),
  })
}
