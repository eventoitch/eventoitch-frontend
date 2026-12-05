import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http } from '@/shared/api'
import { renderPagina } from '@/test/render'
import { hoyLocal } from '../lib/catalogo'
import { CatalogoPage } from './CatalogoPage'

const api = new MockAdapter(http)
const HOY = hoyLocal()

function evento(id: number, titulo: string, fechaInicio: string, extra: object = {}) {
  return {
    idEvento: id,
    titulo,
    descripcion: null,
    cupoMaximo: 40,
    esAlAireLibre: false,
    estado: 'PROGRAMADO',
    agendas: [
      {
        idAgenda: id,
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
  await screen.findByRole('heading', { level: 1 })
}

const listado = () => screen.getByRole('region', { name: 'Eventos' })
const tarjetas = async () => within(listado()).findAllByRole('article')

describe('CatalogoPage', () => {
  beforeEach(() => api.reset())

  it('muestra los eventos vigentes con fecha, horario y lugar', async () => {
    await abrirCatalogo([
      evento(1, 'Hackathon', '2099-03-14'),
      evento(2, 'Feria pasada', '2000-01-01'),
      evento(3, 'Cancelado', '2099-01-01', { estado: 'CANCELADO' }),
    ])

    const tarjeta = await within(listado()).findByRole('article', { name: 'Hackathon' })
    expect(within(tarjeta).getByText('14')).toBeInTheDocument()
    expect(within(tarjeta).getByText('10:00 – 12:00')).toBeInTheDocument()
    expect(within(tarjeta).getByText('Auditorio A')).toBeInTheDocument()
    expect(screen.queryByText('Feria pasada')).not.toBeInTheDocument()
    expect(screen.queryByText('Cancelado')).not.toBeInTheDocument()
  })

  it('cada tarjeta lleva al detalle del evento', async () => {
    await abrirCatalogo([evento(7, 'Hackathon', '2099-03-14')])
    const tarjeta = await within(listado()).findByRole('article', { name: 'Hackathon' })

    expect(within(tarjeta).getByRole('link', { name: 'Hackathon' })).toHaveAttribute(
      'href',
      '/eventos/7',
    )
  })

  it('destaca el proximo evento en la portada', async () => {
    await abrirCatalogo([evento(1, 'Torneo', '2099-04-01'), evento(2, 'Hackathon', '2099-03-14')])

    const destacado = await screen.findByRole('region', { name: 'Próximo evento' })
    expect(within(destacado).getByText('Hackathon')).toBeInTheDocument()
  })

  it('agrupa los eventos por mes', async () => {
    await abrirCatalogo([evento(1, 'Hackathon', '2099-03-14'), evento(2, 'Torneo', '2099-04-01')])

    await tarjetas()
    expect(within(listado()).getByRole('heading', { name: 'marzo de 2099' })).toBeInTheDocument()
    expect(within(listado()).getByRole('heading', { name: 'abril de 2099' })).toBeInTheDocument()
  })

  it('busca por nombre y ofrece limpiar cuando no hay coincidencias', async () => {
    await abrirCatalogo([evento(1, 'Hackathon', '2099-03-14'), evento(2, 'Torneo', '2099-04-01')])
    const usuario = userEvent.setup()
    await tarjetas()

    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar eventos' }), 'torneo')
    expect(await tarjetas()).toHaveLength(1)

    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar eventos' }), 'xyz')
    expect(screen.getByText('Ningún evento coincide con tu búsqueda')).toBeInTheDocument()
    await usuario.click(screen.getAllByRole('button', { name: 'Limpiar filtros' })[0])
    expect(await tarjetas()).toHaveLength(2)
  })

  it('filtra por periodo con los atajos', async () => {
    await abrirCatalogo([evento(1, 'Hoy mismo', HOY), evento(2, 'Lejano', '2099-04-01')])
    await tarjetas()

    await userEvent.setup().click(screen.getByRole('radio', { name: 'Hoy' }))

    const visibles = await tarjetas()
    expect(visibles).toHaveLength(1)
    expect(within(visibles[0]).getByText('Hoy mismo')).toBeInTheDocument()
  })

  it('filtra por una fecha elegida en el calendario', async () => {
    await abrirCatalogo([evento(1, 'Hoy mismo', HOY), evento(2, 'Lejano', '2099-04-01')])
    const usuario = userEvent.setup()
    await tarjetas()

    await usuario.click(screen.getByRole('button', { name: 'Elegir fecha' }))
    const [anio, mes, dia] = HOY.split('-').map(Number)
    const etiqueta = new Intl.DateTimeFormat('es-MX', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(anio, mes - 1, dia))
    await usuario.click(
      await screen.findByRole('button', { name: new RegExp(`(^|, )${etiqueta}$`, 'i') }),
    )

    const visibles = await tarjetas()
    expect(visibles).toHaveLength(1)
    expect(within(visibles[0]).getByText('Hoy mismo')).toBeInTheDocument()
  })

  it('puede mostrar solo los eventos al aire libre', async () => {
    await abrirCatalogo([
      evento(1, 'Torneo', '2099-04-01', { esAlAireLibre: true }),
      evento(2, 'Hackathon', '2099-03-14'),
    ])
    await tarjetas()

    await userEvent.setup().click(screen.getByRole('switch', { name: 'Solo al aire libre' }))

    const visibles = await tarjetas()
    expect(visibles).toHaveLength(1)
    expect(within(visibles[0]).getByText('Torneo')).toBeInTheDocument()
  })

  it('descarga el evento para el calendario y lo confirma', async () => {
    // jsdom no navega: se evita el clic real del enlace de descarga.
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    await abrirCatalogo([evento(1, 'Hackathon', '2099-03-14')])
    const tarjeta = await within(listado()).findByRole('article', { name: 'Hackathon' })

    await userEvent
      .setup()
      .click(within(tarjeta).getByRole('button', { name: 'Agregar Hackathon a mi calendario' }))

    expect(await screen.findByText('Hackathon se descargó para tu calendario')).toBeInTheDocument()
  })

  it('muestra 12 eventos y carga mas con "Ver más eventos"', async () => {
    const muchos = Array.from({ length: 13 }, (_, i) =>
      evento(i + 1, `Evento ${i + 1}`, `2099-05-${String(i + 1).padStart(2, '0')}`),
    )
    await abrirCatalogo(muchos)

    expect(await tarjetas()).toHaveLength(12)
    await userEvent.setup().click(screen.getByRole('button', { name: 'Ver más eventos' }))
    expect(await tarjetas()).toHaveLength(13)
  })

  it('avisa cuando no hay eventos programados', async () => {
    await abrirCatalogo([evento(2, 'Feria pasada', '2000-01-01')])
    expect(await screen.findByText('No hay eventos programados por ahora')).toBeInTheDocument()
  })

  it('marca los eventos sin fecha confirmada', async () => {
    await abrirCatalogo([evento(1, 'Conferencia', '2099-01-01', { agendas: null })])
    const tarjeta = await within(listado()).findByRole('article', { name: 'Conferencia' })
    expect(within(tarjeta).getAllByText('Fecha por confirmar').length).toBeGreaterThan(0)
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
    expect(await within(listado()).findByRole('article', { name: 'Hackathon' })).toBeInTheDocument()
  })
})
