import { useMutation, useQueryClient } from '@tanstack/react-query'

/** Cualquier cambio a un evento puede afectar su agenda y su asistencia. */
export function useMutacionEvento<T, R>(mutationFn: (datos: T) => Promise<R>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all(
        ['eventos', 'agenda', 'asistencia'].map((clave) =>
          queryClient.invalidateQueries({ queryKey: [clave] }),
        ),
      ),
  })
}
