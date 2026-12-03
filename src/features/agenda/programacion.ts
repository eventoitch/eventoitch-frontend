import type { Programacion } from './api'

/** Formulario de una programacion (espacio, fechas y horario) tal como lo escribe el usuario. */
export const VACIO_PROGRAMACION = {
  espacioId: '',
  fechaInicio: '',
  fechaFin: '',
  horaInicio: '',
  horaFin: '',
}

export type FormularioProgramacion = typeof VACIO_PROGRAMACION

export const aPayload = (f: FormularioProgramacion): Programacion => ({
  espacioId: Number(f.espacioId),
  fechaInicio: f.fechaInicio,
  ...(f.fechaFin ? { fechaFin: f.fechaFin } : {}),
  horaInicio: f.horaInicio,
  horaFin: f.horaFin,
})

export const programacionValida = (f: FormularioProgramacion) =>
  Boolean(f.espacioId && f.fechaInicio && f.horaInicio && f.horaFin)
