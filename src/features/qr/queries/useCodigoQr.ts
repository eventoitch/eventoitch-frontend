import { isAxiosError } from 'axios'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { codigoDeInscripcion, generarCodigo } from '../api/qrApi'

const claveDe = (inscripcionId: number) => ['qr', 'inscripcion', inscripcionId] as const

export function useCodigoQr(inscripcionId: number) {
  return useQuery({
    queryKey: claveDe(inscripcionId),
    queryFn: () => codigoDeInscripcion(inscripcionId),
    retry: false,
  })
}

/** El codigo nuevo reemplaza al de la cache: el anterior ya no sirve. */
export function useGenerarCodigo(inscripcionId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => generarCodigo(inscripcionId),
    onSuccess: (codigo) => queryClient.setQueryData(claveDe(inscripcionId), codigo),
  })
}

/** Pide el codigo en cuanto una inscripcion queda confirmada, sin esperar a que se abra Mi QR. */
export function useCodigoAlInscribirse() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: generarCodigo,
    // ms-qr duerme en el plan gratuito y contesta 503 mientras despierta.
    retry: (intentos, error) =>
      intentos < 4 && isAxiosError(error) && error.response?.status === 503,
    retryDelay: 15_000,
    onSuccess: (codigo, inscripcionId) => queryClient.setQueryData(claveDe(inscripcionId), codigo),
  })
}
