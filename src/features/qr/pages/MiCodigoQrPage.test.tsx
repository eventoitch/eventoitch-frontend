import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http, tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import { MiCodigoQrPage } from './MiCodigoQrPage'

const api = new MockAdapter(http)

const evento = (idEvento: number, titulo: string) => ({
  idEvento,
  titulo,
  descripcion: null,
  cupoMaximo: 30,
  esAlAireLibre: false,
  estado: 'PROGRAMADO',
  agendas: [
    {
      idAgenda: idEvento * 100,
      nombreEspacio: 'Auditorio',
      fechaInicio: '2099-03-14',
      fechaFin: null,
      horaInicio: '10:00:00',
      horaFin: '12:00:00',
    },
  ],
})

const inscripcion = (id: number, eventoId: number, estado = 'INSCRITO') => ({
  id,
  eventoId,
  estudianteId: 7,
  fechaInscripcion: '2026-11-01T10:00:00',
  estado,
})

const codigo = (id: number, inscripcionId: number, extra: object = {}) => ({
  id,
  inscripcionId,
  estudianteId: 7,
  agendaId: 100,
  codigo: null,
  qrImagenBase64: 'iVBORw0KGgo=',
  fechaGeneracion: '2099-03-01T16:00:00Z',
  fechaExpiracion: '2099-03-14T18:00:00Z',
  fueUsado: false,
  ...extra,
})

const SIN_CODIGO = {
  status: 404,
  mensaje: 'La inscripción 10 no tiene un código QR activo',
  detalles: [],
}

async function abrir() {
  api.onGet('/eventos/buscar').reply(200, [evento(1, 'Taller de React'), evento(2, 'Congreso')])
  api
    .onGet('/inscripciones/estudiante/7')
    .reply(200, [inscripcion(10, 1), inscripcion(20, 2, 'EN_LISTA_ESPERA')])
  renderPagina('/panel/mi-qr', <MiCodigoQrPage />)
  return userEvent.setup()
}

const pase = (titulo: string) => screen.findByRole('article', { name: titulo })

const NUEVO = { qrImagenBase64: 'Tk9VVkVBVQ==' }

/** Espera a que el pase muestre la imagen del codigo recien generado. */
const muestraElNuevo = (pase: HTMLElement) =>
  vi.waitFor(() =>
    expect(within(pase).getByRole('img')).toHaveAttribute(
      'src',
      `data:image/png;base64,${NUEVO.qrImagenBase64}`,
    ),
  )

describe('MiCodigoQrPage', () => {
  beforeEach(() => {
    api.reset()
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
  })
  afterEach(() => tokenStore.set(null))

  it('muestra el codigo vigente solo de las inscripciones confirmadas', async () => {
    api.onGet('/codigos-qr/inscripciones/10').reply(200, codigo(5, 10))
    await abrir()

    const taller = await pase('Taller de React')
    const imagen = await within(taller).findByRole('img', { name: 'Código QR de Taller de React' })
    expect(imagen).toHaveAttribute('src', 'data:image/png;base64,iVBORw0KGgo=')
    expect(
      within(taller).getByText(/Vale hasta el 14 de marzo de 2099(,| a las) 12:00/),
    ).toBeInTheDocument()
    expect(within(taller).getByRole('link', { name: 'Descargar' })).toHaveAttribute(
      'download',
      'qr-taller-de-react.png',
    )
    expect(screen.queryByRole('article', { name: 'Congreso' })).not.toBeInTheDocument()
  })

  it('genera el codigo cuando aun no tiene uno', async () => {
    api.onGet('/codigos-qr/inscripciones/10').reply(404, SIN_CODIGO)
    api.onPost('/codigos-qr').reply(201, codigo(6, 10, { codigo: 'texto-del-qr' }))
    const usuario = await abrir()

    const taller = await pase('Taller de React')
    await usuario.click(await within(taller).findByRole('button', { name: 'Generar código QR' }))

    expect(
      await within(taller).findByRole('img', { name: 'Código QR de Taller de React' }),
    ).toBeInTheDocument()
    expect(JSON.parse(api.history.post[0].data)).toEqual({ inscripcionId: 10 })
  })

  it('genera uno nuevo despues de avisar que el anterior deja de servir', async () => {
    api.onGet('/codigos-qr/inscripciones/10').reply(200, codigo(5, 10))
    api.onPost('/codigos-qr').reply(201, codigo(6, 10, NUEVO))
    const usuario = await abrir()

    const taller = await pase('Taller de React')
    await usuario.click(await within(taller).findByRole('button', { name: 'Generar uno nuevo' }))
    const confirmar = await screen.findByRole('alertdialog')
    expect(confirmar).toHaveTextContent('El código actual dejará de servir')
    expect(api.history.post).toHaveLength(0)
    await usuario.click(within(confirmar).getByRole('button', { name: 'Generar uno nuevo' }))

    await muestraElNuevo(taller)
    expect(api.history.post).toHaveLength(1)
  })

  it('con la entrada registrada ya no ofrece generar otro', async () => {
    api.onGet('/codigos-qr/inscripciones/10').reply(200, codigo(5, 10, { fueUsado: true }))
    await abrir()

    const taller = await pase('Taller de React')
    expect(await within(taller).findByText('Entrada registrada')).toBeInTheDocument()
    expect(within(taller).queryByRole('button', { name: /Generar/ })).not.toBeInTheDocument()
  })

  it('un codigo vencido se puede volver a generar sin confirmar', async () => {
    api
      .onGet('/codigos-qr/inscripciones/10')
      .reply(200, codigo(5, 10, { fechaExpiracion: '2020-01-01T18:00:00Z' }))
    api.onPost('/codigos-qr').reply(201, codigo(6, 10, NUEVO))
    const usuario = await abrir()

    const taller = await pase('Taller de React')
    expect(await within(taller).findByText('Vencido')).toBeInTheDocument()
    await usuario.click(within(taller).getByRole('button', { name: 'Generar código QR' }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    await muestraElNuevo(taller)
  })

  it('muestra por que el servicio no pudo generarlo', async () => {
    api.onGet('/codigos-qr/inscripciones/10').reply(404, SIN_CODIGO)
    api.onPost('/codigos-qr').reply(409, {
      status: 409,
      mensaje: 'El evento no tiene una agenda vigente; no se puede generar el código QR',
      detalles: [],
    })
    const usuario = await abrir()

    const taller = await pase('Taller de React')
    await usuario.click(await within(taller).findByRole('button', { name: 'Generar código QR' }))

    expect(
      await screen.findByText(
        'El evento no tiene una agenda vigente; no se puede generar el código QR',
      ),
    ).toBeInTheDocument()
  })

  it('si el servicio de QR falla, lo dice en el pase y permite reintentar', async () => {
    api.onGet('/codigos-qr/inscripciones/10').replyOnce(503, {
      status: 503,
      mensaje: 'ms-qr no responde',
      detalles: [],
    })
    api.onGet('/codigos-qr/inscripciones/10').reply(200, codigo(5, 10))
    const usuario = await abrir()

    const taller = await pase('Taller de React')
    expect(await within(taller).findByText('ms-qr no responde')).toBeInTheDocument()
    await usuario.click(within(taller).getByRole('button', { name: 'Reintentar' }))

    expect(
      await within(taller).findByRole('img', { name: 'Código QR de Taller de React' }),
    ).toBeInTheDocument()
  })

  it('sin inscripciones confirmadas invita a buscar eventos', async () => {
    api.onGet('/eventos/buscar').reply(200, [evento(2, 'Congreso')])
    api.onGet('/inscripciones/estudiante/7').reply(200, [inscripcion(20, 2, 'EN_LISTA_ESPERA')])
    renderPagina('/panel/mi-qr', <MiCodigoQrPage />)

    expect(
      await screen.findByText('Aún no tienes un lugar confirmado en un evento próximo'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explorar eventos' })).toBeInTheDocument()
  })
})
