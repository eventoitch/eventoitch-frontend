import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http } from '@/shared/api'
import { renderPagina } from '@/test/render'
import { AgendaPage } from './AgendaPage'

const api = new MockAdapter(http)

const reserva = {
  idAgenda: 9,
  eventoId: 5,
  tituloEvento: 'Feria',
  espacioId: 2,
  nombreEspacio: 'Auditorio',
  fechaInicio: '2027-02-10',
  fechaFin: null,
  horaInicio: '10:00:00',
  horaFin: '12:00:00',
}

describe('AgendaPage', () => {
  beforeEach(() => api.reset())

  it('quita una programacion a traves de ms-eventos', async () => {
    api.onGet('/agendas/buscar').reply(200, [reserva])
    api.onPut('/eventos/5/decision').reply(200, {})
    renderPagina('/panel/agenda', <AgendaPage />)
    const usuario = userEvent.setup()

    const fila = await screen.findByRole('row', { name: /Feria/ })
    expect(within(fila).getByText('Auditorio')).toBeInTheDocument()
    await usuario.click(within(fila).getByRole('button', { name: 'Acciones de Feria' }))
    await usuario.click(await screen.findByRole('menuitem', { name: 'Quitar programación' }))
    await usuario.click(screen.getByRole('button', { name: 'Sí, quitar' }))

    expect(await screen.findByText('Se quitó la programación')).toBeInTheDocument()
    expect(JSON.parse(api.history.put[0].data)).toEqual({ accion: 'CANCELAR', agendaId: 9 })
  })

  it('muestra el error del servidor con opcion de reintentar', async () => {
    api.onGet('/agendas/buscar').reply(503, { mensaje: 'Agenda no responde', detalles: [] })
    renderPagina('/panel/agenda', <AgendaPage />)

    expect(await screen.findByText('Agenda no responde')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
  })
})
