import type { Agenda, Evento } from '../types/evento'
import { armarCatalogo, filtrarCatalogo } from './catalogo'

const HOY = '2026-12-05'

function agenda(datos: Partial<Agenda>): Agenda {
  return {
    idAgenda: 1,
    nombreEspacio: 'Auditorio',
    fechaInicio: HOY,
    fechaFin: null,
    horaInicio: '09:00:00',
    horaFin: '11:00:00',
    ...datos,
  }
}

function evento(datos: Partial<Evento>): Evento {
  return {
    idEvento: 1,
    titulo: 'Evento',
    descripcion: null,
    cupoMaximo: 30,
    esAlAireLibre: false,
    estado: 'PROGRAMADO',
    agendas: [agenda({})],
    ...datos,
  }
}

const titulos = (lista: { evento: Evento }[]) => lista.map((item) => item.evento.titulo)

describe('armarCatalogo', () => {
  it('deja solo eventos presentes y futuros, ordenados por la fecha mas proxima', () => {
    const catalogo = armarCatalogo(
      [
        evento({ titulo: 'Pasado', agendas: [agenda({ fechaInicio: '2026-11-01' })] }),
        evento({ titulo: 'Futuro', agendas: [agenda({ fechaInicio: '2027-01-10' })] }),
        evento({ titulo: 'Hoy tarde', agendas: [agenda({ horaInicio: '16:00:00' })] }),
        evento({ titulo: 'Hoy temprano', agendas: [agenda({ horaInicio: '08:00:00' })] }),
        evento({
          titulo: 'En curso',
          agendas: [agenda({ fechaInicio: '2026-12-01', fechaFin: '2026-12-06' })],
        }),
      ],
      HOY,
    )
    expect(titulos(catalogo)).toEqual(['En curso', 'Hoy temprano', 'Hoy tarde', 'Futuro'])
  })

  it('toma la proxima programacion de un evento con varias', () => {
    const [item] = armarCatalogo(
      [
        evento({
          agendas: [
            agenda({ idAgenda: 1, fechaInicio: '2026-11-20' }),
            agenda({ idAgenda: 3, fechaInicio: '2027-02-01' }),
            agenda({ idAgenda: 2, fechaInicio: '2026-12-15' }),
          ],
        }),
      ],
      HOY,
    )
    expect(item.proxima?.idAgenda).toBe(2)
  })

  it('quita los cancelados, los finalizados y los que no tienen programacion', () => {
    const catalogo = armarCatalogo(
      [
        evento({ titulo: 'Cancelado', estado: 'CANCELADO' }),
        evento({ titulo: 'Finalizado', estado: 'FINALIZADO' }),
        evento({ titulo: 'Sin programar', agendas: [] }),
        evento({ titulo: 'Reprogramado', estado: 'REPROGRAMADO' }),
      ],
      HOY,
    )
    expect(titulos(catalogo)).toEqual(['Reprogramado'])
  })

  it('conserva al final los eventos cuya agenda no se pudo consultar', () => {
    const catalogo = armarCatalogo(
      [evento({ titulo: 'Sin agenda', agendas: null }), evento({ titulo: 'Con fecha' })],
      HOY,
    )
    expect(titulos(catalogo)).toEqual(['Con fecha', 'Sin agenda'])
    expect(catalogo[1].proxima).toBeNull()
  })
})

describe('filtrarCatalogo', () => {
  const catalogo = armarCatalogo(
    [
      evento({ titulo: 'Taller de Programación', agendas: [agenda({ nombreEspacio: 'Lab 3' })] }),
      evento({
        titulo: 'Torneo de fútbol',
        agendas: [agenda({ fechaInicio: '2026-12-10', nombreEspacio: 'Cancha' })],
      }),
      evento({ titulo: 'Conferencia', agendas: null }),
    ],
    HOY,
  )

  it('busca por titulo o lugar sin importar acentos ni mayusculas', () => {
    expect(titulos(filtrarCatalogo(catalogo, { texto: 'programacion', fecha: '' }))).toEqual([
      'Taller de Programación',
    ])
    expect(titulos(filtrarCatalogo(catalogo, { texto: 'FUTBOL', fecha: '' }))).toEqual([
      'Torneo de fútbol',
    ])
    expect(titulos(filtrarCatalogo(catalogo, { texto: 'cancha', fecha: '' }))).toEqual([
      'Torneo de fútbol',
    ])
  })

  it('filtra por los eventos que ocurren en una fecha', () => {
    expect(titulos(filtrarCatalogo(catalogo, { texto: '', fecha: '2026-12-10' }))).toEqual([
      'Torneo de fútbol',
    ])
  })

  it('sin filtros devuelve todo', () => {
    expect(filtrarCatalogo(catalogo, { texto: '  ', fecha: '' })).toHaveLength(3)
  })
})
