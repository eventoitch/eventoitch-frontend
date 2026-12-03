import { screen, waitFor, within } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import { http } from '../../api/http'
import { renderRutas } from '../../test/render'
import type { Agenda } from './api'
import { AgendaPage } from './AgendaPage'

const api = new MockAdapter(http)
const montar = (inicial = '/agenda?evento=1') =>
  renderRutas([{ path: '/agenda', element: <AgendaPage /> }], inicial)

const reserva: Agenda = {
  idAgenda: 10,
  eventoId: 1,
  tituloEvento: 'Feria',
  espacioId: 4,
  nombreEspacio: 'Auditorio',
  fechaInicio: '2027-03-01',
  fechaFin: '2027-03-01',
  horaInicio: '09:00:00',
  horaFin: '11:00:00',
}
const formulario = async (nombre: string) =>
  within(await screen.findByRole('form', { name: nombre }))

describe('AgendaPage', () => {
  beforeEach(() => api.reset())
  afterEach(() => vi.restoreAllMocks())

  it('muestra la carga y la agenda del evento', async () => {
    api.onGet('/api/agenda/evento/1').reply(200, [reserva])
    montar()

    expect(screen.getByRole('status')).toHaveTextContent('Cargando')
    expect(await screen.findByRole('cell', { name: 'Auditorio' })).toBeInTheDocument()
    expect(api.history.get[0].url).toBe('/api/agenda/evento/1')
    expect(api.history.get[0].baseURL).toBe('')
  })

  it('muestra el estado vacio', async () => {
    api.onGet('/api/agenda/evento/1').reply(200, [])
    montar()

    expect(await screen.findByText('El evento no tiene agenda')).toBeInTheDocument()
  })

  it('muestra el mensaje del error', async () => {
    api.onGet('/api/agenda/evento/1').reply(500, { mensaje: 'Ocurrió un error interno' })
    montar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Ocurrió un error interno')
  })

  it('valida el id antes de consultar', async () => {
    api.onGet('/api/agenda/evento/2').reply(200, [])
    const { usuario } = montar('/agenda')
    const consulta = screen.getByLabelText('Ver agenda del evento (id)')

    await usuario.type(consulta, 'abc')
    await usuario.click(screen.getByRole('button', { name: 'Consultar' }))
    expect(screen.getByText('Escribe un número entero mayor a 0')).toBeInTheDocument()
    expect(api.history.get.filter((g) => g.url?.includes('/evento/'))).toHaveLength(0)

    await usuario.clear(consulta)
    await usuario.type(consulta, '2')
    await usuario.click(screen.getByRole('button', { name: 'Consultar' }))
    expect(await screen.findByText('El evento no tiene agenda')).toBeInTheDocument()
  })

  it('sin evento muestra todas las programaciones con enlace al detalle', async () => {
    api.onGet('/api/agenda/buscar').reply(200, [reserva])
    montar('/agenda')

    expect(await screen.findByRole('link', { name: 'Ver programación 10' })).toHaveAttribute(
      'href',
      '/agenda/10',
    )
  })

  it('marca como pendiente la agenda por persona', () => {
    montar('/agenda')

    expect(screen.getByRole('region', { name: 'Agenda de una persona' })).toHaveTextContent(
      'Pendiente',
    )
  })

  it('valida la reserva', async () => {
    const { usuario } = montar('/agenda')
    const form = await formulario('Reservar espacio')

    await usuario.type(form.getByLabelText('Hora de inicio'), '11:00')
    await usuario.type(form.getByLabelText('Hora final'), '10:00')
    await usuario.type(form.getByLabelText('Fecha de inicio'), '2027-03-02')
    await usuario.type(form.getByLabelText('Fecha final (opcional)'), '2027-03-01')
    await usuario.type(form.getByLabelText('Id del evento'), '1')
    await usuario.type(form.getByLabelText('Id del espacio'), '4')
    await usuario.click(form.getByRole('button', { name: 'Reservar' }))

    expect(
      await form.findByText('La hora final debe ser después de la inicial'),
    ).toBeInTheDocument()
    expect(form.getByText('La fecha final no puede ser antes de la inicial')).toBeInTheDocument()
    expect(api.history.post).toHaveLength(0)
  })

  it('reserva con la ruta y el cuerpo correctos y recarga la agenda', async () => {
    api.onGet('/api/agenda/evento/1').reply(200, [reserva])
    api.onPost('/api/agenda/reservar').reply(201, reserva)
    const { usuario } = montar()
    await screen.findByRole('table')
    const form = await formulario('Reservar espacio')

    await usuario.type(form.getByLabelText('Id del espacio'), '4')
    await usuario.type(form.getByLabelText('Fecha de inicio'), '2027-03-05')
    await usuario.type(form.getByLabelText('Hora de inicio'), '09:00')
    await usuario.type(form.getByLabelText('Hora final'), '10:00')
    await usuario.click(form.getByRole('button', { name: 'Reservar' }))

    expect(await form.findByText('Espacio reservado')).toBeInTheDocument()
    expect(api.history.post[0].url).toBe('/api/agenda/reservar')
    expect(JSON.parse(api.history.post[0].data)).toEqual({
      eventoId: 1,
      espacioId: 4,
      fechaInicio: '2027-03-05',
      horaInicio: '09:00',
      horaFin: '10:00',
    })
    expect(api.history.get).toHaveLength(2)
  })

  it('cambia el titulo', async () => {
    api.onGet('/api/agenda/evento/1').reply(200, [reserva])
    api.onPut('/api/agenda/evento/1/titulo').reply(204)
    const { usuario } = montar()
    const form = await formulario('Cambiar título')

    await usuario.click(form.getByRole('button', { name: 'Cambiar título' }))
    expect(await form.findByText('Escribe el título')).toBeInTheDocument()
    expect(api.history.put).toHaveLength(0)

    await usuario.type(form.getByLabelText('Nuevo título'), 'Expo')
    await usuario.click(form.getByRole('button', { name: 'Cambiar título' }))

    expect(await form.findByText('Título actualizado')).toBeInTheDocument()
    expect(JSON.parse(api.history.put[0].data)).toEqual({ titulo: 'Expo' })
  })

  it('elimina solo tras confirmar y muestra el error si falla', async () => {
    api.onGet('/api/agenda/evento/1').reply(200, [reserva])
    api.onDelete('/api/agenda/10').replyOnce(404, { mensaje: 'Agenda no encontrada: 10' })
    api.onDelete('/api/agenda/10').reply(204)
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false)
    const { usuario } = montar()
    const boton = await screen.findByRole('button', { name: 'Eliminar reserva 10' })

    await usuario.click(boton)
    expect(api.history.delete).toHaveLength(0)

    confirmar.mockReturnValue(true)
    await usuario.click(boton)
    expect(await screen.findByRole('alert')).toHaveTextContent('Agenda no encontrada: 10')

    await waitFor(() => expect(boton).toBeEnabled())
    await usuario.click(boton)
    await waitFor(() => expect(api.history.get).toHaveLength(2))
    expect(api.history.delete.at(-1)?.url).toBe('/api/agenda/10')
  })
})
