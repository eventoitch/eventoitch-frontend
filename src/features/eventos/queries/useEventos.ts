import { useQuery } from '@tanstack/react-query'
import { buscarEventos } from '../api/eventosApi'

export function useEventos() {
  return useQuery({ queryKey: ['eventos'], queryFn: buscarEventos })
}
