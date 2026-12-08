import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  cambiarEstado,
  cancelarInscripcion,
  inscripcionesDeEvento,
  resolverSolicitud,
  type EstadoEditable,
} from '../api/inscripcionesApi'

const claveDe = (eventoId: number | undefined) => ['inscripciones', 'evento', eventoId] as const

/** Inscripciones de un evento para el organizador; sin evento elegido no consulta. */
export function useInscripcionesDeEvento(eventoId: number | undefined) {
  return useQuery({
    queryKey: claveDe(eventoId),
    queryFn: () => inscripcionesDeEvento(eventoId!),
    enabled: eventoId !== undefined,
  })
}

/**
 * Cambiar de estado o cancelar puede mover a otros (al cancelar un inscrito, el servicio promueve al
 * primero de la lista de espera), asi que se recarga la lista completa del evento.
 */
function useRecargar(eventoId: number) {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: claveDe(eventoId) })
}

export function useCambiarEstado(eventoId: number) {
  const recargar = useRecargar(eventoId)
  return useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: EstadoEditable }) =>
      cambiarEstado(id, estado),
    onSuccess: recargar,
  })
}

export function useCancelarDeEvento(eventoId: number) {
  const recargar = useRecargar(eventoId)
  return useMutation({ mutationFn: cancelarInscripcion, onSuccess: recargar })
}

export function useResolverSolicitud(eventoId: number) {
  const recargar = useRecargar(eventoId)
  return useMutation({
    mutationFn: ({ id, decision }: { id: number; decision: 'autorizar' | 'rechazar' }) =>
      resolverSolicitud(id, decision),
    onSuccess: recargar,
  })
}
