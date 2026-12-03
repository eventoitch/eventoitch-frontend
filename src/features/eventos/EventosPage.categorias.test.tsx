import { screen, within } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import { http } from '../../api/http'
import { evento } from '../../test/evento'
import { renderRutas } from '../../test/render'
import { EventosPage } from './EventosPage'

const api = new MockAdapter(http)
const montar = () => renderRutas([{ path: '/eventos', element: <EventosPage /> }], '/eventos')

describe('EventosPage: categoria y organizador', () => {
  beforeEach(() => {
    api.reset()
    api.onGet('/api/evento/buscar').reply(200, [evento({ categoriaId: 2, organizadorId: 3 })])
    api
      .onGet('/api/categorias')
      .reply(200, [
        { id: 2, nombre: 'Académico', descripcion: null, colorIdentificador: null, estatus: 1 },
      ])
    api.onGet('/api/v1/usuarios').reply(200, {
      content: [
        {
          id: 3,
          nombre: 'Ana',
          apellidos: 'López',
          numeroControl: '21520001',
          email: 'ana@itch.edu.mx',
          telefono: null,
          fotografia: null,
          tipoUsuario: 'ORGANIZADOR',
          estado: 1,
          fechaBaja: null,
        },
      ],
      page: { size: 200, number: 0, totalElements: 1, totalPages: 1 },
    })
  })
  afterEach(() => vi.restoreAllMocks())

  it('muestra el nombre de la categoria y del organizador en lugar de un marcador', async () => {
    montar()

    const fila = within(await screen.findByRole('row', { name: /Feria de ciencias/ }))
    expect(fila.getByRole('cell', { name: 'Académico' })).toBeInTheDocument()
    expect(fila.getByRole('cell', { name: 'Ana López' })).toBeInTheDocument()
    expect(screen.queryByText(/falta agregar/)).not.toBeInTheDocument()
  })

  it('avisa con el id cuando el organizador no existe en ms-usuarios', async () => {
    api.onGet('/api/v1/usuarios').reply(200, {
      content: [],
      page: { size: 200, number: 0, totalElements: 0, totalPages: 0 },
    })
    montar()

    expect(await screen.findByText('usuario 3 no encontrado')).toBeInTheDocument()
  })
})
