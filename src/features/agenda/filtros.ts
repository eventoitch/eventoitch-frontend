import type { Agenda } from './api'

export const SIN_FILTROS = { espacioId: '', desde: '', hasta: '' }
export type FiltrosAgenda = typeof SIN_FILTROS

/** Una programacion entra si usa el espacio y alguno de sus dias cae dentro del rango pedido. */
export const filtrarAgenda = (agendas: Agenda[], f: FiltrosAgenda) =>
  agendas.filter(
    (a) =>
      (!f.espacioId || a.espacioId === Number(f.espacioId)) &&
      (!f.desde || (a.fechaFin ?? a.fechaInicio) >= f.desde) &&
      (!f.hasta || a.fechaInicio <= f.hasta),
  )
