import type { Evento } from '@/features/eventos'
import type { Constancia } from '../types/constancia'
import { eventosParaSolicitar, fechaEmision, porcentaje } from './constancias'

const evento = (idEvento: number, titulo: string, estado: Evento['estado']): Evento => ({
  idEvento,
  titulo,
  descripcion: null,
  cupoMaximo: 30,
  esAlAireLibre: false,
  estado,
  agendas: [],
})

const constancia = (eventoId: number): Constancia => ({
  id: eventoId * 10,
  eventoId,
  estudianteId: 7,
  folioUnico: `ITCH-2026-${eventoId}`,
  fechaEmision: '2026-11-16T10:00:00',
  plantillaUsada: 'PARTICIPACION',
  porcentajeAsistencia: 100,
  urlDocumentoPDF: null,
  estatus: 1,
})

describe('constancias', () => {
  it('solo ofrece eventos finalizados con inscripcion vigente y sin constancia', () => {
    const eventos = [
      evento(1, 'Taller', 'FINALIZADO'),
      evento(2, 'Feria', 'PROGRAMADO'),
      evento(3, 'Congreso', 'FINALIZADO'),
      evento(4, 'Torneo', 'FINALIZADO'),
    ]
    const inscripciones = [
      { eventoId: 1, estado: 'INSCRITO' },
      { eventoId: 2, estado: 'INSCRITO' },
      { eventoId: 3, estado: 'INSCRITO' },
      { eventoId: 4, estado: 'CANCELADO' },
    ]

    const resultado = eventosParaSolicitar(inscripciones, eventos, [constancia(3)])

    expect(resultado.map((e) => e.titulo)).toEqual(['Taller'])
  })

  it('formatea fecha y porcentaje', () => {
    expect(fechaEmision('2026-11-16T10:00:00')).toMatch(/16 de noviembre de 2026/)
    expect(fechaEmision(null)).toBeNull()
    expect(porcentaje(66.6667)).toBe('66.7 %')
  })
})
