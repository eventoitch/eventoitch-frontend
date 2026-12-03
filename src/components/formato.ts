/** El servidor manda LocalTime como HH:mm:ss; en pantalla basta HH:mm. */
export const hora = (valor: string) => valor.slice(0, 5)

const FECHA = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })

/** AAAA-MM-DD -> "2 dic 2026". Se arma en hora local para no recorrer el dia por la zona horaria. */
export function fechaLegible(valor: string) {
  const [anio, mes, dia] = valor.split('-').map(Number)
  return anio && mes && dia ? FECHA.format(new Date(anio, mes - 1, dia)) : valor
}

export const rangoLegible = (inicio: string, fin: string | null) =>
  fin && fin !== inicio ? `${fechaLegible(inicio)} – ${fechaLegible(fin)}` : fechaLegible(inicio)

export const horario = (inicio: string, fin: string) => `${hora(inicio)} – ${hora(fin)}`

export const rangoFechas = (inicio: string, fin: string | null) =>
  fin && fin !== inicio ? `${inicio} a ${fin}` : inicio
