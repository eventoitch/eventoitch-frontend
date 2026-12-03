import { screen, waitFor, within } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import { http } from '../../api/http'
import { evento } from '../../test/evento'
import { renderRutas } from '../../test/render'
import { EventosPage } from './EventosPage'

const api = new MockAdapter(http)
const montar = (inicial = '/eventos') =>
  renderRutas([{ path: '/eventos', element: <EventosPage /> }], inicial)

const muchos = Array.from({ length: 12 }, (_, i) =>
  evento({ idEvento: i + 1, titulo: `Evento ${i + 1}` }),
)
const titulos = () =>
  within(screen.getByRole('table'))
    .getAllByRole('link')
    .map((l) => l.textContent)

describe('EventosPage', () => {
  beforeEach(() => api.reset())

  it('muestra la carga y despues los datos, pidiendo la ruta real', async () => {
    api.onGet('/api/evento/buscar').reply(200, [evento()])
    montar()

    expect(screen.getByRole('status')).toHaveTextContent('Cargando')
    expect(await screen.findByRole('link', { name: 'Feria de ciencias' })).toHaveAttribute(
      'href',
      '/eventos/1',
    )
    expect(api.history.get[0].url).toBe('/api/evento/buscar')
    expect(api.history.get[0].baseURL).toBe('')
  })

  it('muestra el estado vacio', async () => {
    api.onGet('/api/evento/buscar').reply(200, [])
    montar()

    expect(await screen.findByText('No hay eventos')).toBeInTheDocument()
  })

  it('muestra el mensaje del error', async () => {
    api.onGet('/api/evento/buscar').reply(503, { message: 'El servicio de Agenda no responde' })
    montar()

    expect(await screen.findByRole('alert')).toHaveTextContent('El servicio de Agenda no responde')
  })

  it('busca por titulo en el servidor', async () => {
    api.onGet('/api/evento/buscar').reply(200, [evento()])
    const { usuario } = montar()

    await usuario.type(screen.getByLabelText('Buscar por título'), 'feria')
    await usuario.click(screen.getByRole('button', { name: 'Buscar' }))

    await waitFor(() => expect(api.history.get.at(-1)?.params).toEqual({ titulo: 'feria' }))
  })

  it('pagina y ordena en el cliente con page, size y sort', async () => {
    api.onGet('/api/evento/buscar').reply(200, muchos)
    const { usuario, router } = montar()
    await screen.findByRole('table')
    expect(titulos()).toHaveLength(10)

    await usuario.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(titulos()).toEqual(['Evento 11', 'Evento 12'])
    expect(router.state.location.search).toContain('page=1')

    await usuario.selectOptions(screen.getByLabelText('Ordenar por'), 'idEvento,desc')
    expect(titulos()[0]).toBe('Evento 12')
    expect(screen.getByText('Página 1 de 2')).toBeInTheDocument()

    await usuario.selectOptions(screen.getByLabelText('Por página'), '20')
    expect(titulos()).toHaveLength(12)
  })

  it('una pagina fuera de rango muestra la ultima', async () => {
    api.onGet('/api/evento/buscar').reply(200, muchos)
    montar('/eventos?page=99')

    expect(await screen.findByText('Página 2 de 2')).toBeInTheDocument()
  })
})
