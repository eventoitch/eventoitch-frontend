import { generarIcs } from './ics'

const base = {
  idAgenda: 9,
  titulo: 'Taller de Spring Boot',
  descripcion: 'Trae tu laptop, con Java 17',
  lugar: 'Lab 3; edificio B',
  fechaInicio: '2026-12-10',
  fechaFin: null,
  horaInicio: '09:00:00',
  horaFin: '11:30:00',
}

describe('generarIcs', () => {
  it('arma un evento de calendario con hora local, lugar y texto escapado', () => {
    const ics = generarIcs(base, new Date('2026-12-05T12:00:00Z'))
    const lineas = ics.split('\r\n')

    expect(lineas[0]).toBe('BEGIN:VCALENDAR')
    expect(lineas).toContain('UID:eventoitch-agenda-9@eventoitch')
    expect(lineas).toContain('DTSTART:20261210T090000')
    expect(lineas).toContain('DTEND:20261210T113000')
    expect(lineas).toContain('SUMMARY:Taller de Spring Boot')
    expect(lineas).toContain('LOCATION:Lab 3\\; edificio B')
    expect(lineas).toContain('DESCRIPTION:Trae tu laptop\\, con Java 17')
    expect(lineas).toContain('DTSTAMP:20261205T120000Z')
    expect(lineas.at(-2)).toBe('END:VCALENDAR')
    expect(ics).not.toContain('RRULE')
  })

  it('repite cada dia las programaciones de varios dias', () => {
    const ics = generarIcs({ ...base, fechaFin: '2026-12-12' }, new Date())
    expect(ics).toContain('RRULE:FREQ=DAILY;UNTIL=20261212T235959')
  })
})
