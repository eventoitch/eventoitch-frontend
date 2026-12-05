import type { Agenda } from '../types/evento'

/** "2026-03-14" como fecha local (sin el corrimiento de zona de `new Date("2026-03-14")`). */
const fechaLocal = (iso: string) => {
  const [anio, mes, dia] = iso.split('-').map(Number)
  return new Date(anio, mes - 1, dia)
}

const MES = new Intl.DateTimeFormat('es-MX', { month: 'short' })
const DIA_SEMANA = new Intl.DateTimeFormat('es-MX', { weekday: 'long' })

/** Partes de la fecha para el bloque de calendario de la tarjeta: "mar", "14", "sábado". */
export function partesFecha(iso: string) {
  const fecha = fechaLocal(iso)
  return {
    mes: MES.format(fecha).replace('.', ''),
    dia: String(fecha.getDate()),
    diaSemana: DIA_SEMANA.format(fecha),
  }
}

const hora = (valor: string) => valor.slice(0, 5)

/** "10:00 – 12:00" */
export const horario = (agenda: Agenda) => `${hora(agenda.horaInicio)} – ${hora(agenda.horaFin)}`

/** "Hasta el 16 mar" para programaciones de varios dias; null si dura un solo dia. */
export function hastaCuando(agenda: Agenda) {
  if (!agenda.fechaFin || agenda.fechaFin === agenda.fechaInicio) return null
  const { dia, mes } = partesFecha(agenda.fechaFin)
  return `Hasta el ${dia} ${mes}`
}

const COMPLETA = new Intl.DateTimeFormat('es-MX', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

/** "sábado 14 de marzo" */
export const fechaCompleta = (iso: string) => COMPLETA.format(fechaLocal(iso)).replace(',', '')
