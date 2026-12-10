import { clasificarLectura } from './lectura'

const HOY = '2026-12-09'
const avance = {
  diasAsistidos: 0,
  diasDelEvento: 1,
  porcentaje: 0,
  porcentajeMinimo: 80,
  cumple: false,
  definitivo: false,
}
const inscritos = [
  { ...avance, id: 31, estudianteId: 7, registros: [] },
  { ...avance, id: 32, estudianteId: 8, registros: [{ fecha: HOY, metodo: 'MANUAL' as const }] },
]
const consulta = (inscripcionId: number, estudianteId: number, fechaUso: string | null = null) => ({
  codigoQrId: 1,
  inscripcionId,
  estudianteId,
  fechaUso,
})

describe('clasificarLectura', () => {
  it('registra a un inscrito del evento que aun no entra hoy', () => {
    expect(clasificarLectura(consulta(31, 7), inscritos, HOY)).toEqual({
      tipo: 'registrar',
      inscripcionId: 31,
      estudianteId: 7,
    })
  })

  it('rechaza el codigo de una inscripcion de otro evento', () => {
    expect(clasificarLectura(consulta(99, 7), inscritos, HOY)).toEqual({ tipo: 'otro-evento' })
  })

  it('avisa si el inscrito ya tiene su asistencia de hoy', () => {
    expect(clasificarLectura(consulta(32, 8), inscritos, HOY)).toEqual({
      tipo: 'ya-registrado',
      estudianteId: 8,
    })
  })

  it('avisa si el codigo ya se uso, aunque hoy no tenga registro', () => {
    expect(clasificarLectura(consulta(31, 7, '2026-12-08T17:00:00Z'), inscritos, HOY)).toEqual({
      tipo: 'codigo-usado',
      estudianteId: 7,
    })
  })
})
