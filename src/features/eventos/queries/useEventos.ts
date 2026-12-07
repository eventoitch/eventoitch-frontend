import { useQuery } from '@tanstack/react-query'
import { buscarEventos, obtenerEvento } from '../api/eventosApi'

export function useEventos() {
  return useQuery({ queryKey: ['eventos'], queryFn: buscarEventos })
}

export function useEvento(id: number) {
  return useQuery({ queryKey: ['eventos', id], queryFn: () => obtenerEvento(id) })
}
