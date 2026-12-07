import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { consultarClima, ultimaConsulta } from '../api/climaApi'

const claveUltima = (eventoId: number) => ['clima', 'ultima', eventoId] as const

export function useUltimaConsulta(eventoId: number) {
  return useQuery({ queryKey: claveUltima(eventoId), queryFn: () => ultimaConsulta(eventoId) })
}

/** Al responder, la consulta nueva pasa a ser la ultima del evento. */
export function useConsultarClima() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: consultarClima,
    onSuccess: (consulta) => {
      queryClient.setQueryData(claveUltima(consulta.eventoId), consulta)
      // Con riesgo, ms-clima pasa el evento a EN_RIESGO en ms-eventos.
      if (consulta.alertaRiesgo) queryClient.invalidateQueries({ queryKey: ['eventos'] })
    },
  })
}
