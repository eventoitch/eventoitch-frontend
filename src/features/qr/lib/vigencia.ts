import type { CodigoQr } from '../types/codigo-qr'

/** ms-qr calcula la vigencia con la hora del instituto. */
const ZONA = 'America/Mexico_City'

const FECHA_HORA = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: ZONA,
})

/** "14 de marzo de 2099, 12:00" */
export const fechaHora = (instante: string) => FECHA_HORA.format(new Date(instante))

export type EstadoCodigo = 'sin-codigo' | 'vigente' | 'vencido' | 'usado'

export function estadoCodigo(codigo: CodigoQr | null, ahora: Date): EstadoCodigo {
  if (!codigo) return 'sin-codigo'
  if (codigo.fueUsado) return 'usado'
  return new Date(codigo.fechaExpiracion) <= ahora ? 'vencido' : 'vigente'
}

/** "Taller de React" -> "qr-taller-de-react.png" */
export function nombreArchivo(titulo: string) {
  const base = titulo
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `qr-${base || 'evento'}.png`
}
