import { useMutation, useQueryClient } from '@tanstack/react-query'

/** La agenda forma parte de la respuesta de eventos y define los dias de asistencia. */
export function useMutacionAgenda<T, R>(mutationFn: (datos: T) => Promise<R>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all(
        ['agenda', 'eventos', 'asistencia'].map((clave) =>
          queryClient.invalidateQueries({ queryKey: [clave] }),
        ),
      ),
  })
}
