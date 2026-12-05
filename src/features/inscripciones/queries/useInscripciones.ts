import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelarInscripcion, inscribirse, misInscripciones } from '../api/inscripcionesApi'

const claveDe = (usuarioId: number | undefined) =>
  ['inscripciones', 'estudiante', usuarioId] as const

/** Inscripciones del usuario de la sesion; sin usuario no consulta. */
export function useMisInscripciones(usuarioId: number | undefined) {
  return useQuery({
    queryKey: claveDe(usuarioId),
    queryFn: () => misInscripciones(usuarioId!),
    enabled: usuarioId !== undefined,
  })
}

export function useInscribirse(usuarioId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (eventoId: number) => inscribirse(eventoId, usuarioId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: claveDe(usuarioId) }),
  })
}

export function useCancelarInscripcion(usuarioId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: cancelarInscripcion,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: claveDe(usuarioId) }),
  })
}
