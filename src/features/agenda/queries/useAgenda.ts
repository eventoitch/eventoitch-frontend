import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  buscarAgendas,
  consultarDisponibilidad,
  type FiltrosAgenda,
  type Franja,
} from '../api/agendaApi'

export function useAgendas(filtros: FiltrosAgenda) {
  return useQuery({
    queryKey: ['agenda', filtros],
    queryFn: () => buscarAgendas(filtros),
    placeholderData: keepPreviousData,
  })
}

/** Solo consulta cuando se pide con `refetch`. */
export function useDisponibilidad(franja: Franja) {
  return useQuery({
    queryKey: ['agenda', 'disponibilidad', franja],
    queryFn: () => consultarDisponibilidad(franja),
    enabled: false,
  })
}
