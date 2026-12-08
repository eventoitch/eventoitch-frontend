import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { bandejaDe, enviarAviso, marcarLeida, type Notificacion } from '../api/notificacionesApi'

const CLAVE = ['notificaciones']

export function useBandeja(usuarioId: number | undefined) {
  return useQuery({
    queryKey: [...CLAVE, usuarioId],
    queryFn: () => bandejaDe(usuarioId!),
    enabled: usuarioId !== undefined,
    refetchInterval: 60_000,
  })
}

/** Marca uno o varios avisos. El contador baja al instante y regresa si el servidor falla. */
export function useMarcarLeidas() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (ids: number[]) => Promise.all(ids.map(marcarLeida)),
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: CLAVE })
      queryClient.setQueriesData<Notificacion[]>({ queryKey: CLAVE }, (avisos) =>
        avisos?.map((a) => (ids.includes(a.id) ? { ...a, leido: true } : a)),
      )
    },
    onError: () => toast.error('No se pudo marcar como leído. Intenta de nuevo.'),
    onSettled: () => queryClient.invalidateQueries({ queryKey: CLAVE }),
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
