import { useQuery } from '@tanstack/react-query'
import { buscarEventos } from './api'

/** Misma clave que Eventos y el verificador de fechas: se comparte la cache. */
export const useListaEventos = () =>
  useQuery({ queryKey: ['eventos', 'lista', ''], queryFn: () => buscarEventos('') })
