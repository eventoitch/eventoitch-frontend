/** Datos de una programacion para el archivo de calendario. */
export interface DatosIcs {
  idAgenda: number
  titulo: string
  descripcion: string | null
  lugar: string | null
  fechaInicio: string
  fechaFin: string | null
  horaInicio: string
  horaFin: string
}

/** Texto de iCalendar (RFC 5545): se escapan \, ; , y saltos de linea. */
const escapar = (texto: string) =>
  texto.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** "2026-12-10" + "09:00:00" -> "20261210T090000" (hora local del evento, sin zona). */
const fechaHora = (fecha: string, hora: string) =>
  `${fecha.replaceAll('-', '')}T${hora.slice(0, 8).padEnd(8, ':00').replaceAll(':', '')}`

const sello = (ahora: Date) =>
  ahora
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '')

/**
 * Archivo .ics de una programacion, para agregarla a Google Calendar, Outlook o el calendario del
 * telefono. Una programacion de varios dias se repite a diario con el mismo horario.
 */
export function generarIcs(datos: DatosIcs, ahora = new Date()): string {
  const varios = datos.fechaFin && datos.fechaFin !== datos.fechaInicio
  const lineas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//EventoITCH//Catalogo//ES',
    'BEGIN:VEVENT',
    `UID:eventoitch-agenda-${datos.idAgenda}@eventoitch`,
    `DTSTAMP:${sello(ahora)}`,
    `DTSTART:${fechaHora(datos.fechaInicio, datos.horaInicio)}`,
    `DTEND:${fechaHora(datos.fechaInicio, datos.horaFin)}`,
    ...(varios ? [`RRULE:FREQ=DAILY;UNTIL=${datos.fechaFin!.replaceAll('-', '')}T235959`] : []),
    `SUMMARY:${escapar(datos.titulo)}`,
    ...(datos.lugar ? [`LOCATION:${escapar(datos.lugar)}`] : []),
    ...(datos.descripcion ? [`DESCRIPTION:${escapar(datos.descripcion)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return lineas.join('\r\n') + '\r\n'
}

/** Descarga el .ics con el nombre del evento. */
export function descargarIcs(datos: DatosIcs) {
  const url = URL.createObjectURL(new Blob([generarIcs(datos)], { type: 'text/calendar' }))
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = `${datos.titulo.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.ics`
  enlace.click()
  URL.revokeObjectURL(url)
}
