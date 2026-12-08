import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http, tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import { MisConstanciasPage } from './MisConstanciasPage'

const api = new MockAdapter(http)

const evento = (idEvento: number, titulo: string, estado = 'FINALIZADO') => ({
  idEvento,
  titulo,
  descripcion: null,
  cupoMaximo: 30,
  esAlAireLibre: false,
  estado,
  agendas: [],
})

const constancia = (id: number, eventoId: number) => ({
  id,
  eventoId,
  estudianteId: 7,
  folioUnico: `ITCH-2026-0000000${id}`,
  fechaEmision: '2026-11-16T10:00:00',
  plantillaUsada: 'PARTICIPACION',
  porcentajeAsistencia: 66.6667,
  urlDocumentoPDF: null,
  estatus: 1,
})

const inscripcion = (eventoId: number) => ({
  id: eventoId * 10,
  eventoId,
  estudianteId: 7,
  fechaInscripcion: '2026-11-01T10:00:00',
  estado: 'INSCRITO',
})

async function abrir() {
  api.onGet('/eventos/buscar').reply(200, [evento(1, 'Taller de React'), evento(2, 'Congreso')])
  api.onGet('/inscripciones/estudiante/7').reply(200, [inscripcion(1), inscripcion(2)])
  api.onGet('/constancias/estudiante/7').reply(200, [constancia(5, 1)])
  api.onGet('/constancias').reply(403)
  renderPagina('/panel/constancias', <MisConstanciasPage />)
  await screen.findByRole('heading', { name: 'Tus constancias' })
  return userEvent.setup()
}

describe('MisConstanciasPage', () => {
  beforeEach(() => {
    api.reset()
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
  })
  afterEach(() => tokenStore.set(null))

  it('muestra solo las constancias del usuario y los eventos que puede pedir', async () => {
    await abrir()

    const emitida = screen.getByRole('article', { name: 'Taller de React' })
    expect(within(emitida).getByText('Constancia de participación')).toBeInTheDocument()
    expect(within(emitida).getByText('Asistencia 66.7 %')).toBeInTheDocument()
    expect(api.history.get.map((p) => p.url)).not.toContain('/constancias')
    expect(screen.getByRole('article', { name: 'Congreso' })).toHaveTextContent(
      'Solicitar constancia',
    )
  })

  it('pide la constancia y muestra el motivo si el servicio la rechaza', async () => {
    const usuario = await abrir()
    api.onPost('/constancias').reply(400, {
      status: 400,
      mensaje: 'Asistencia insuficiente: 33.3% (1 de 3 dias). Minimo requerido: 66%',
    })

    await usuario.click(screen.getByRole('button', { name: 'Solicitar constancia' }))

    expect(await screen.findByText(/Asistencia insuficiente/)).toBeInTheDocument()
    expect(JSON.parse(api.history.post[0].data)).toEqual({ eventoId: 2, estudianteId: 7 })
  })

  it('descarga el PDF como Blob con el token', async () => {
    const usuario = await abrir()
    api.onGet('/constancias/5/pdf').reply(200, new Blob(['%PDF'], { type: 'application/pdf' }))
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    await usuario.click(screen.getByRole('button', { name: 'Descargar PDF' }))

    await vi.waitFor(() => expect(click).toHaveBeenCalled())
    expect(api.history.get.find((p) => p.url === '/constancias/5/pdf')?.responseType).toBe('blob')
    click.mockRestore()
  })
})
