import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http } from '@/shared/api'
import { renderPagina } from '@/test/render'
import { CatalogoPage } from './CatalogoPage'

const api = new MockAdapter(http)

function evento(id: number, titulo: string, fechaInicio: string, extra: object = {}) {
  return {
    idEvento: id,
    titulo,
    descripcion: null,
    categoriaId: 1,
    organizadorId: 1,
    cupoMaximo: 40,
    esAlAireLibre: false,
    estado: 'PROGRAMADO',
    estatus: 1,
    ciclo: '2099-1',
    agendas: [
      {
        idAgenda: id,
        eventoId: id,
        nombreEspacio: 'Auditorio A',
        fechaInicio,
        fechaFin: null,
        horaInicio: '10:00:00',
        horaFin: '12:00:00',
      },
    ],
    ...extra,
  }
}

async function abrirCatalogo(eventos: object[]) {
  api.onGet('/eventos/buscar').reply(200, eventos)
  renderPagina('/', <CatalogoPage />)
  await screen.findByRole('heading', { name: 'Próximos eventos' })
}

describe('CatalogoPage', () => {
  beforeEach(() => api.reset())

  it('muestra los eventos vigentes con fecha, horario y lugar', async () => {
    await abrirCatalogo([
      evento(1, 'Hackathon', '2099-03-14'),
      evento(2, 'Feria pasada', '2000-01-01'),
      evento(3, 'Cancelado', '2099-01-01', { estado: 'CANCELADO' }),
    ])

    const tarjeta = (await screen.findByRole('article', { name: 'Hackathon' })) as HTMLElement
    expect(within(tarjeta).getByText('14')).toBeInTheDocument()
    expect(within(tarjeta).getByText('10:00 – 12:00')).toBeInTheDocument()
    expect(within(tarjeta).getByText('Auditorio A')).toBeInTheDocument()
    expect(screen.queryByText('Feria pasada')).not.toBeInTheDocument()
    expect(screen.queryByText('Cancelado')).not.toBeInTheDocument()
  })

  it('busca por nombre y ofrece limpiar cuando no hay coincidencias', async () => {
    await abrirCatalogo([evento(1, 'Hackathon', '2099-03-14'), evento(2, 'Torneo', '2099-04-01')])
    const usuario = userEvent.setup()

    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar eventos' }), 'torneo')
    expect(screen.getByRole('article', { name: 'Torneo' })).toBeInTheDocument()
    expect(screen.queryByRole('article', { name: 'Hackathon' })).not.toBeInTheDocument()

    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar eventos' }), 'xyz')
    expect(screen.getByText('Ningún evento coincide con tu búsqueda')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    expect(screen.getAllByRole('article')).toHaveLength(2)
  })

  it('filtra por fecha', async () => {
    await abrirCatalogo([evento(1, 'Hackathon', '2099-03-14'), evento(2, 'Torneo', '2099-04-01')])

    await userEvent.setup().type(screen.getByLabelText('Fecha'), '2099-04-01')

    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByRole('article', { name: 'Torneo' })).toBeInTheDocument()
  })

  it('muestra 12 eventos y carga mas con "Ver más eventos"', async () => {
    const muchos = Array.from({ length: 13 }, (_, i) =>
      evento(i + 1, `Evento ${i + 1}`, `2099-05-${String(i + 1).padStart(2, '0')}`),
    )
    await abrirCatalogo(muchos)

    expect(await screen.findAllByRole('article')).toHaveLength(12)
    await userEvent.setup().click(screen.getByRole('button', { name: 'Ver más eventos' }))
    expect(screen.getAllByRole('article')).toHaveLength(13)
    expect(screen.queryByRole('button', { name: 'Ver más eventos' })).not.toBeInTheDocument()
  })

  it('avisa cuando no hay eventos programados', async () => {
    await abrirCatalogo([evento(2, 'Feria pasada', '2000-01-01')])
    expect(await screen.findByText('No hay eventos programados por ahora')).toBeInTheDocument()
  })

  it('marca los eventos sin fecha confirmada', async () => {
    await abrirCatalogo([evento(1, 'Conferencia', '2099-01-01', { agendas: null })])
    const tarjeta = await screen.findByRole('article', { name: 'Conferencia' })
    expect(within(tarjeta).getByText('Fecha por confirmar')).toBeInTheDocument()
  })

  it('muestra el error y permite reintentar', async () => {
    api.onGet('/eventos/buscar').replyOnce(503, {
      status: 503,
      mensaje: 'El servicio de Eventos no responde',
      detalles: [],
    })
    api.onGet('/eventos/buscar').reply(200, [evento(1, 'Hackathon', '2099-03-14')])
    renderPagina('/', <CatalogoPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('El servicio de Eventos no responde')
    await userEvent.setup().click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('article', { name: 'Hackathon' })).toBeInTheDocument()
  })
})
