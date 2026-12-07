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
