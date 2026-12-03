import { screen, waitFor, within } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import { http } from '../../api/http'
import { evento } from '../../test/evento'
import { renderRutas } from '../../test/render'
import type { Rol } from '../../roles/roles'
import { EventosDeHoy } from './EventosDeHoy'
import { clasificarEventos, hoyISO } from './dia'
import type { Inscrito } from './api'

const api = new MockAdapter(http)
const montar = (rol: Rol = 'DOCENTE') =>
  renderRutas([{ path: '/asistencia', element: <EventosDeHoy /> }], '/asistencia', rol)

const hoy = hoyISO()
const enCurso = evento({
  agendas: [
    {
      idAgenda: 10,
      espacioId: 4,
      nombreEspacio: 'Auditorio',
      fechaInicio: hoy,
      fechaFin: hoy,
      horaInicio: '00:00:00',
      horaFin: '23:59:00',
    },
  ],
})

const inscrito = (cambios: Partial<Inscrito> = {}): Inscrito => ({
  id: 20,
  eventoId: 1,
  estudianteId: 7,
  estado: 'INSCRITO',
  diasAsistidos: 0,
  diasDelEvento: 1,
  porcentaje: 0,
  porcentajeMinimo: 70,
  cumple: false,
  definitivo: false,
  registros: [],
  ...cambios,
})

describe('EventosDeHoy', () => {
  beforeEach(() => api.reset())

  it('muestra los eventos del dia y registra la asistencia de un inscrito sin enviar fecha', async () => {
    api.onGet('/api/evento/buscar').reply(200, [enCurso])
    api.onGet('/api/asistencia/evento/1/inscritos').reply(200, [inscrito()])
    api.onPost('/api/asistencia/registrar').reply(201, { idAsistencia: 1, fecha: hoy })
    const { usuario } = montar('DOCENTE')

    await usuario.click(await screen.findByRole('button', { name: 'Registrar asistencia' }))
    await usuario.click(
      await screen.findByRole('button', { name: 'Registrar asistencia de hoy: inscripción 20' }),
    )

    await waitFor(() => expect(api.history.post).toHaveLength(1))
    expect(api.history.post[0].url).toBe('/api/asistencia/registrar')
    expect(JSON.parse(api.history.post[0].data)).toEqual({
      inscripcionId: 20,
      metodoValidacion: 'MANUAL',
    })
  })

  it('marca como registrada la asistencia del dia y no vuelve a ofrecer el boton', async () => {
    api.onGet('/api/evento/buscar').reply(200, [enCurso])
    api
      .onGet('/api/asistencia/evento/1/inscritos')
      .reply(200, [
        inscrito({ registros: [{ fecha: hoy, horaEntrada: '09:00:00', metodo: 'MANUAL' }] }),
      ])
    const { usuario } = montar('ORGANIZADOR')

    await usuario.click(await screen.findByRole('button', { name: 'Registrar asistencia' }))

    const lista = await screen.findByText('Registrada hoy')
    expect(lista).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Registrar asistencia de hoy: inscripción 20' }),
    ).not.toBeInTheDocument()
  })

  it('no muestra el boton de registro al estudiante', async () => {
    api.onGet('/api/evento/buscar').reply(200, [enCurso])
    montar('ESTUDIANTE')

    expect(await screen.findByText('Feria de ciencias')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Registrar asistencia' })).not.toBeInTheDocument()
  })

  it('muestra el error al registrar sin perder la lista', async () => {
    api.onGet('/api/evento/buscar').reply(200, [enCurso])
    api.onGet('/api/asistencia/evento/1/inscritos').reply(200, [inscrito()])
    api
      .onPost('/api/asistencia/registrar')
      .reply(409, { mensaje: 'Fuera del horario de asistencia' })
    const { usuario } = montar('DOCENTE')

    await usuario.click(await screen.findByRole('button', { name: 'Registrar asistencia' }))
    await usuario.click(
      await screen.findByRole('button', { name: 'Registrar asistencia de hoy: inscripción 20' }),
    )

    const tarjeta = within(screen.getByRole('listitem'))
    expect(await tarjeta.findByRole('alert')).toHaveTextContent('Fuera del horario de asistencia')
    expect(
      tarjeta.getByRole('button', { name: 'Registrar asistencia de hoy: inscripción 20' }),
    ).toBeEnabled()
  })
})

describe('clasificarEventos', () => {
  it('separa los eventos de hoy de los proximos y deja fuera los terminados', () => {
    const manana = '2999-01-02'
    const proximo = evento({
      idEvento: 2,
      agendas: [{ ...enCurso.agendas![0], fechaInicio: manana, fechaFin: manana }],
    })
    const cancelado = evento({ idEvento: 3, estado: 'CANCELADO' })

    const { hoyEv, proximos } = clasificarEventos([enCurso, proximo, cancelado], hoy)

    expect(hoyEv.map((e) => e.idEvento)).toEqual([1])
    expect(proximos.map((e) => e.idEvento)).toEqual([2])
  })
})
