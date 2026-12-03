import { screen, within } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import { http } from '../../api/http'
import { renderRutas } from '../../test/render'
import type { Agenda } from './api'
import { AgendaDetallePage } from './AgendaDetallePage'

const api = new MockAdapter(http)
const montar = () =>
  renderRutas([{ path: '/agenda/:id', element: <AgendaDetallePage /> }], '/agenda/10')

const programacion: Agenda = {
  idAgenda: 10,
  eventoId: 1,
  tituloEvento: 'Feria',
  espacioId: 4,
  nombreEspacio: 'Auditorio',
  fechaInicio: '2027-03-01',
  fechaFin: '2027-03-02',
  horaInicio: '09:00:00',
  horaFin: '11:00:00',
}

describe('AgendaDetallePage', () => {
  beforeEach(() => api.reset())

  it('muestra todos los datos de la programacion', async () => {
    api.onGet('/api/agenda/10').reply(200, programacion)
    montar()

    expect(await screen.findByText('Auditorio')).toBeInTheDocument()
    expect(screen.getByText('1 mar 2027 – 2 mar 2027')).toBeInTheDocument()
    expect(screen.getByText('09:00 – 11:00')).toBeInTheDocument()
    expect(api.history.get[0].url).toBe('/api/agenda/10')
  })

  it('reprograma con PUT y el cuerpo completo de la programacion', async () => {
    api.onGet('/api/agenda/10').reply(200, programacion)
    api.onPut('/api/agenda/10').reply(200, { ...programacion, espacioId: 5 })
    const { usuario } = montar()
    await usuario.click(await screen.findByRole('button', { name: 'Reprogramar' }))
    const form = within(await screen.findByRole('form', { name: 'Reprogramar reserva' }))

    await usuario.clear(form.getByLabelText('Espacio (id)'))
    await usuario.type(form.getByLabelText('Espacio (id)'), '5')
    await usuario.click(form.getByRole('button', { name: 'Guardar cambios' }))

    await vi.waitFor(() => expect(api.history.put).toHaveLength(1))
    expect(api.history.put[0].url).toBe('/api/agenda/10')
    expect(JSON.parse(api.history.put[0].data)).toEqual({
      espacioId: 5,
      fechaInicio: '2027-03-01',
      fechaFin: '2027-03-02',
      horaInicio: '09:00',
      horaFin: '11:00',
    })
  })
})
