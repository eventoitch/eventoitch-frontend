import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { bandejaDe, enviarAviso, marcarLeida } from '../api/notificacionesApi'

const CLAVE = ['notificaciones']

export function useBandeja(usuarioId: number | undefined) {
  return useQuery({
    queryKey: [...CLAVE, usuarioId],
    queryFn: () => bandejaDe(usuarioId!),
    enabled: usuarioId !== undefined,
    refetchInterval: 60_000,
  })
}

export function useMarcarLeida() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: marcarLeida,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CLAVE }),
  })
}

/** Envia el mismo aviso a cada destinatario y cuenta los que fallaron. */
export function useEnviarAvisos() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (aviso: { usuarios: number[]; titulo: string; mensaje: string }) => {
      const envios = await Promise.allSettled(
        aviso.usuarios.map((id) => enviarAviso(id, aviso.titulo, aviso.mensaje)),
      )
      const fallidos = envios.filter((e) => e.status === 'rejected').length
      if (fallidos === envios.length) throw new Error('No se pudo enviar el aviso')
      return { enviados: envios.length - fallidos, fallidos }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CLAVE }),
  })
}
