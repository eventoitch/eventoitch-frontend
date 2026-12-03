import { evento } from '../../test/evento'
import { estadoVisible, terminaEn, vencido } from './vencimiento'

const conAgenda = (fechaInicio: string, fechaFin: string | null, horaFin = '11:00:00') =>
  evento({
    estado: 'PROGRAMADO',
    agendas: [
      {
        idAgenda: 1,
        espacioId: 1,
        nombreEspacio: null,
        fechaInicio,
        fechaFin,
        horaInicio: '09:00:00',
        horaFin,
      },
    ],
  })

describe('verificador de fechas', () => {
  const ahora = new Date(2026, 11, 2, 12, 0) // 2 dic 2026

  it('un evento del 27 de noviembre sigue "activo" en el servidor pero se ve finalizado', () => {
    const e = conAgenda('2026-11-27', null)
    expect(vencido(e, ahora)).toBe(true)
    expect(estadoVisible(e, ahora)).toBe('FINALIZADO')
  })

  it('usa la ultima programacion y la hora final', () => {
    expect(terminaEn(conAgenda('2026-12-02', null, '18:00:00'))).toEqual(
      new Date(2026, 11, 2, 18, 0),
    )
    expect(vencido(conAgenda('2026-12-02', null, '18:00:00'), ahora)).toBe(false)
    expect(vencido(conAgenda('2026-11-30', '2026-12-05'), ahora)).toBe(false)
  })

  it('no toca cancelados ni eventos sin agenda conocida', () => {
    expect(vencido({ ...conAgenda('2026-11-27', null), estado: 'CANCELADO' }, ahora)).toBe(false)
    expect(vencido(evento({ agendas: null }), ahora)).toBe(false)
    expect(vencido(evento({ agendas: [] }), ahora)).toBe(false)
  })
})
