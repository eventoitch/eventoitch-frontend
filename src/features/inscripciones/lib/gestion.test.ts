import { contarPorEstado, fechaInscripcion, filtrarPorEstado } from './gestion'
import type { Inscripcion } from '../types/inscripcion'

const inscripcion = (id: number, estado: Inscripcion['estado']): Inscripcion => ({
  id,
  eventoId: 3,
  estudianteId: id,
  fechaInscripcion: '2026-11-16T10:30:00',
  estado,
})

const lista = [
  inscripcion(1, 'INSCRITO'),
  inscripcion(2, 'INSCRITO'),
  inscripcion(3, 'EN_LISTA_ESPERA'),
  inscripcion(4, 'CANCELADO'),
]

describe('gestion de inscripciones', () => {
  it('cuenta las inscripciones por estado', () => {
    expect(contarPorEstado(lista)).toEqual({ INSCRITO: 2, EN_LISTA_ESPERA: 1, CANCELADO: 1 })
  })

  it('filtra por estado o deja todas', () => {
    expect(filtrarPorEstado(lista, 'EN_LISTA_ESPERA').map((i) => i.id)).toEqual([3])
    expect(filtrarPorEstado(lista, 'TODOS')).toHaveLength(4)
  })

  it('formatea la fecha de inscripcion y tolera que no venga', () => {
    expect(fechaInscripcion('2026-11-16T10:30:00')).toMatch(/16 nov/)
    expect(fechaInscripcion(null)).toBe('Sin fecha')
  })
})
