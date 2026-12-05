import type { Agenda, Evento } from '../types/evento'
import {
  agruparPorMes,
  armarCatalogo,
  etiquetaTemporal,
  eventoAbierto,
  filtrarCatalogo,
  type FiltrosCatalogo,
} from './catalogo'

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

const SIN_FILTROS: FiltrosCatalogo = {
  texto: '',
  periodo: 'todos',
  fecha: '',
  soloAireLibre: false,
}
const con = (cambio: Partial<FiltrosCatalogo>) => ({ ...SIN_FILTROS, ...cambio })

describe('filtrarCatalogo', () => {
  const catalogo = armarCatalogo(
    [
      evento({ titulo: 'Taller de Programación', agendas: [agenda({ nombreEspacio: 'Lab 3' })] }),
      evento({
        titulo: 'Torneo de fútbol',
        esAlAireLibre: true,
        agendas: [agenda({ fechaInicio: '2026-12-10', nombreEspacio: 'Cancha' })],
      }),
      evento({ titulo: 'Feria', agendas: [agenda({ fechaInicio: '2027-01-20' })] }),
      evento({ titulo: 'Conferencia', agendas: null }),
    ],
    HOY,
  )
  const filtrar = (cambio: Partial<FiltrosCatalogo>) =>
    titulos(filtrarCatalogo(catalogo, con(cambio), HOY))

  it('busca por titulo o lugar sin importar acentos ni mayusculas', () => {
    expect(filtrar({ texto: 'programacion' })).toEqual(['Taller de Programación'])
    expect(filtrar({ texto: 'FUTBOL' })).toEqual(['Torneo de fútbol'])
    expect(filtrar({ texto: 'cancha' })).toEqual(['Torneo de fútbol'])
  })

  it('filtra por periodo: hoy, los proximos 7 dias o lo que resta del mes', () => {
    expect(filtrar({ periodo: 'hoy' })).toEqual(['Taller de Programación'])
    expect(filtrar({ periodo: 'semana' })).toEqual(['Taller de Programación', 'Torneo de fútbol'])
    expect(filtrar({ periodo: 'mes' })).toEqual(['Taller de Programación', 'Torneo de fútbol'])
  })

  it('una fecha elegida tiene prioridad sobre el periodo', () => {
    expect(filtrar({ periodo: 'hoy', fecha: '2027-01-20' })).toEqual(['Feria'])
  })

  it('puede mostrar solo los eventos al aire libre', () => {
    expect(filtrar({ soloAireLibre: true })).toEqual(['Torneo de fútbol'])
  })

  it('sin filtros devuelve todo', () => {
    expect(filtrar({ texto: '  ' })).toHaveLength(4)
  })
})

describe('agruparPorMes', () => {
  it('agrupa por el mes de la proxima fecha y deja al final los que no tienen fecha', () => {
    const catalogo = armarCatalogo(
      [
        evento({ titulo: 'Diciembre', agendas: [agenda({ fechaInicio: '2026-12-20' })] }),
        evento({ titulo: 'Enero', agendas: [agenda({ fechaInicio: '2027-01-08' })] }),
        evento({ titulo: 'Sin fecha', agendas: null }),
        evento({
          titulo: 'En curso desde noviembre',
          agendas: [agenda({ fechaInicio: '2026-11-28', fechaFin: '2026-12-07' })],
        }),
      ],
      HOY,
    )
    const grupos = agruparPorMes(catalogo, HOY)
    expect(grupos.map((g) => [g.titulo, titulos(g.items)])).toEqual([
      ['diciembre de 2026', ['En curso desde noviembre', 'Diciembre']],
      ['enero de 2027', ['Enero']],
      ['Fecha por confirmar', ['Sin fecha']],
    ])
  })
})

describe('etiquetaTemporal', () => {
  it('distingue hoy, manana y en curso', () => {
    expect(etiquetaTemporal(agenda({}), HOY)).toBe('Hoy')
    expect(etiquetaTemporal(agenda({ fechaInicio: '2026-12-06' }), HOY)).toBe('Mañana')
    expect(
      etiquetaTemporal(agenda({ fechaInicio: '2026-12-01', fechaFin: '2026-12-09' }), HOY),
    ).toBe('En curso')
    expect(etiquetaTemporal(agenda({ fechaInicio: '2026-12-20' }), HOY)).toBeNull()
  })
})

describe('eventoAbierto', () => {
  it('acepta inscripciones si no esta cerrado y le queda alguna fecha', () => {
    expect(eventoAbierto(evento({}), HOY)).toBe(true)
    expect(eventoAbierto(evento({ estado: 'CANCELADO' }), HOY)).toBe(false)
    expect(eventoAbierto(evento({ agendas: [agenda({ fechaInicio: '2026-11-01' })] }), HOY)).toBe(
      false,
    )
    expect(eventoAbierto(evento({ agendas: [] }), HOY)).toBe(false)
  })

  it('sin agenda consultable deja decidir al servidor', () => {
    expect(eventoAbierto(evento({ agendas: null }), HOY)).toBe(true)
  })
})
