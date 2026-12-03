import { useEffect, useRef } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { buscarEventos, finalizarEvento, type Evento, type EstadoEvento } from './api'

/**
 * Verificador de fechas. Un evento cuya ultima programacion ya paso debe estar finalizado.
 * El servicio aun no lo hace solo (PENDIENTE: tarea programada en ms-eventos), asi que el front:
 *  1. muestra como finalizado todo evento vencido, para cualquier rol, y
 *  2. para organizador y administrador, lo finaliza en el servidor (FinalizadorAutomatico).
 */
const TERMINALES: EstadoEvento[] = ['CANCELADO', 'FINALIZADO']

/** Momento en que termina el evento: fin de su ultima programacion. undefined si no se sabe. */
export function terminaEn(evento: Pick<Evento, 'agendas'>): Date | undefined {
  const fines = (evento.agendas ?? []).map((a) => {
    const [anio, mes, dia] = (a.fechaFin ?? a.fechaInicio).split('-').map(Number)
    const [h, m] = a.horaFin.split(':').map(Number)
    return new Date(anio, mes - 1, dia, h, m)
  })
  return fines.length ? new Date(Math.max(...fines.map(Number))) : undefined
}

export function vencido(evento: Evento, ahora = new Date()) {
  if (TERMINALES.includes(evento.estado)) return false
  const fin = terminaEn(evento)
  return fin !== undefined && fin < ahora
}

/** Estado para mostrar: un evento vencido se ve finalizado aunque el servidor aun no lo cambie. */
export const estadoVisible = (evento: Evento, ahora = new Date()): EstadoEvento =>
  vencido(evento, ahora) ? 'FINALIZADO' : evento.estado

/** Finaliza en el servidor los eventos vencidos, una sola vez por evento y sesion. */
export function useFinalizarVencidos(activo: boolean) {
  const queryClient = useQueryClient()
  const intentados = useRef(new Set<number>())
  const eventos = useQuery({
    queryKey: ['eventos', 'lista', ''],
    queryFn: () => buscarEventos(''),
    enabled: activo,
  })

  useEffect(() => {
    if (!activo || !eventos.data) return
    const pendientes = eventos.data.filter((e) => vencido(e) && !intentados.current.has(e.idEvento))
    if (pendientes.length === 0) return
    pendientes.forEach((e) => intentados.current.add(e.idEvento))
    void (async () => {
      let hechos = 0
      for (const e of pendientes) {
        try {
          await finalizarEvento(e.idEvento)
          hechos++
        } catch {
          // El servidor puede rechazarlo (o estar en solo lectura); se sigue mostrando finalizado.
        }
      }
      if (hechos > 0) {
        toast.success(`Se finalizaron ${hechos} evento(s) cuya fecha ya pasó`)
        await queryClient.invalidateQueries({ queryKey: ['eventos'] })
      }
    })()
  }, [activo, eventos.data, queryClient])
}
