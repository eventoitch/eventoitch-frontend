/**
 * Ciclos escolares. El servicio guarda `AAAA-1` (enero a junio) o `AAAA-2` (agosto a diciembre).
 * En el front se elige el periodo en una lista y el año se toma de la fecha del evento.
 */
export type Periodo = '1' | '2'

export const PERIODOS: { valor: Periodo; nombre: string }[] = [
  { valor: '1', nombre: 'Enero – Junio' },
  { valor: '2', nombre: 'Agosto – Diciembre' },
]

/** Julio es receso: se asigna al primer ciclo, que es el que termina. */
export const periodoDeMes = (mes: number): Periodo => (mes <= 7 ? '1' : '2')

const FECHA = /^(\d{4})-(\d{2})-\d{2}$/

/** Periodo sugerido por una fecha AAAA-MM-DD; undefined si la fecha aun no es valida. */
export const periodoDeFecha = (fecha: string | undefined): Periodo | undefined => {
  const m = FECHA.exec(fecha ?? '')
  return m ? periodoDeMes(Number(m[2])) : undefined
}

export const anioDeFecha = (fecha: string | undefined) => FECHA.exec(fecha ?? '')?.[1]

export const cicloDe = (anio: string | number, periodo: Periodo) => `${anio}-${periodo}`

export const nombrePeriodo = (periodo: Periodo, anio: string | number) =>
  `${PERIODOS.find((p) => p.valor === periodo)!.nombre} ${anio}`

/** Periodo del ciclo del servicio (`2027-1` -> '1'). */
export const periodoDeCiclo = (ciclo: string | null | undefined) =>
  /^\d{4}-([12])$/.exec(ciclo ?? '')?.[1] as Periodo | undefined
