import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { constanciasDe, descargarPdf, solicitarConstancia } from '../api/constanciasApi'
import { guardarArchivo } from '@/shared/lib/archivo'
import type { Constancia } from '../types/constancia'

const claveDe = (usuarioId: number | undefined) => ['constancias', 'usuario', usuarioId] as const

/** Constancias vigentes del usuario de la sesion; sin usuario no consulta. */
export function useMisConstancias(usuarioId: number | undefined) {
  return useQuery({
    queryKey: claveDe(usuarioId),
    queryFn: () => constanciasDe(usuarioId!),
    enabled: usuarioId !== undefined,
  })
}

export function useSolicitarConstancia(usuarioId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (eventoId: number) => solicitarConstancia(eventoId, usuarioId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: claveDe(usuarioId) }),
  })
}

/** Descarga el PDF y lo guarda como constancia-<folio>.pdf. */
export function useDescargarConstancia() {
  return useMutation({
    mutationFn: async (constancia: Constancia) => {
      const pdf = await descargarPdf(constancia.id)
      guardarArchivo(pdf, `constancia-${constancia.folioUnico}.pdf`)
    },
  })
}
