import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http, tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import { EventoDetallePage } from './EventoDetallePage'

const api = new MockAdapter(http)

const HACKATHON = {
  idEvento: 5,
  titulo: 'Hackathon',
  descripcion: '48 horas para resolver un reto real.',
  cupoMaximo: 60,
  esAlAireLibre: false,
  estado: 'PROGRAMADO',
  agendas: [
    {
      idAgenda: 1,
      nombreEspacio: 'Centro de Información',
      fechaInicio: '2099-03-14',
      fechaFin: null,
      horaInicio: '08:00:00',
      horaFin: '20:00:00',
    },
    {
      idAgenda: 2,
      nombreEspacio: 'Auditorio',
      fechaInicio: '2099-03-15',
      fechaFin: null,
      horaInicio: '09:00:00',
      horaFin: '13:00:00',
    },
  ],
}

function inscripcion(estado: string, id = 30) {
  return { id, eventoId: 5, estudianteId: 7, fechaInscripcion: '2099-01-01T10:00:00', estado }
}

async function abrirDetalle(evento: object = HACKATHON) {
  api.onGet('/eventos/5').reply(200, evento)
  renderPagina('/eventos/5', <EventoDetallePage />, { patron: '/eventos/:id' })
  await screen.findByRole('heading', { level: 1, name: (evento as typeof HACKATHON).titulo })
}

const tarjetaInscripcion = () => screen.getByRole('region', { name: 'Inscripción' })

describe('EventoDetallePage', () => {
  beforeEach(() => {
    api.reset()
    tokenStore.set(null)
  })
  afterEach(() => tokenStore.set(null))

  it('muestra la descripcion y todas las fechas con su lugar', async () => {
    await abrirDetalle()

    expect(screen.getByText('48 horas para resolver un reto real.')).toBeInTheDocument()
    const fechas = screen.getByRole('region', { name: 'Fechas y lugar' })
    expect(within(fechas).getAllByRole('listitem')).toHaveLength(2)
    expect(within(fechas).getByText('Centro de Información')).toBeInTheDocument()
    expect(within(fechas).getByText('09:00 – 13:00')).toBeInTheDocument()
  })

  it('sin sesion, "Inscribirme" lleva al login y luego regresa al evento', async () => {
    await abrirDetalle()

    await userEvent
      .setup()
      .click(within(tarjetaInscripcion()).getByRole('button', { name: 'Inscribirme' }))

    expect(screen.getByText('ruta /login desde /eventos/5')).toBeInTheDocument()
  })

  it('un estudiante se inscribe y ve su estado', async () => {
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    api.onGet('/inscripciones/estudiante/7').replyOnce(200, [])
    api.onPost('/inscripciones').reply(201, inscripcion('INSCRITO'))
    api.onGet('/inscripciones/estudiante/7').reply(200, [inscripcion('INSCRITO')])
    await abrirDetalle()

    await userEvent
      .setup()
      .click(await within(tarjetaInscripcion()).findByRole('button', { name: 'Inscribirme' }))

    expect(await screen.findByText('Quedaste inscrito en Hackathon')).toBeInTheDocument()
    expect(JSON.parse(api.history.post[0].data)).toEqual({ eventoId: 5, estudianteId: 7 })
    expect(await within(tarjetaInscripcion()).findByText('Inscrito')).toBeInTheDocument()
  })

  it('avisa cuando queda en lista de espera', async () => {
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    api.onGet('/inscripciones/estudiante/7').reply(200, [])
    api.onPost('/inscripciones').reply(201, inscripcion('EN_LISTA_ESPERA'))
    await abrirDetalle()

    await userEvent
      .setup()
      .click(await within(tarjetaInscripcion()).findByRole('button', { name: 'Inscribirme' }))

    expect(
      await screen.findByText('El cupo está lleno: quedaste en lista de espera'),
    ).toBeInTheDocument()
  })

  it('muestra el error del servidor al inscribirse', async () => {
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    api.onGet('/inscripciones/estudiante/7').reply(200, [])
    api.onPost('/inscripciones').reply(409, {
      status: 409,
      mensaje: 'El horario se traslapa con otro evento en el que estás inscrito',
      detalles: [],
    })
    await abrirDetalle()

    await userEvent
      .setup()
      .click(await within(tarjetaInscripcion()).findByRole('button', { name: 'Inscribirme' }))

    expect(await within(tarjetaInscripcion()).findByRole('alert')).toHaveTextContent(
      'El horario se traslapa con otro evento en el que estás inscrito',
    )
  })

  it('un inscrito puede cancelar despues de confirmar', async () => {
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    api.onGet('/inscripciones/estudiante/7').replyOnce(200, [inscripcion('INSCRITO')])
    api.onDelete('/inscripciones/30').reply(200, 'Inscripcion cancelada')
    api.onGet('/inscripciones/estudiante/7').reply(200, [inscripcion('CANCELADO')])
    await abrirDetalle()
    const usuario = userEvent.setup()

    await usuario.click(
      await within(tarjetaInscripcion()).findByRole('button', { name: 'Cancelar inscripción' }),
    )
    await usuario.click(await screen.findByRole('button', { name: 'Sí, cancelar' }))

    expect(await screen.findByText('Cancelaste tu inscripción a Hackathon')).toBeInTheDocument()
    expect(api.history.delete).toHaveLength(1)
    expect(
      await within(tarjetaInscripcion()).findByRole('button', { name: 'Inscribirme' }),
    ).toBeInTheDocument()
  })

  it('no ofrece inscribirse a un evento cerrado', async () => {
    await abrirDetalle({ ...HACKATHON, estado: 'FINALIZADO' })

    expect(
      within(tarjetaInscripcion()).getByText('Las inscripciones están cerradas'),
    ).toBeInTheDocument()
    expect(
      within(tarjetaInscripcion()).queryByRole('button', { name: 'Inscribirme' }),
    ).not.toBeInTheDocument()
  })

  it('un organizador no se inscribe', async () => {
    tokenStore.set(jwtDePrueba({ ...CLAIMS_ESTUDIANTE, rol: 'ORGANIZADOR' }))
    await abrirDetalle()

    expect(
      within(tarjetaInscripcion()).queryByRole('button', { name: 'Inscribirme' }),
    ).not.toBeInTheDocument()
    expect(api.history.get.some((p) => p.url?.startsWith('/inscripciones'))).toBe(false)
  })

  it('avisa si el evento no existe', async () => {
    api
      .onGet('/eventos/5')
      .reply(404, { status: 404, mensaje: 'Evento no encontrado', detalles: [] })
    renderPagina('/eventos/5', <EventoDetallePage />, { patron: '/eventos/:id' })

    expect(
      await screen.findByText('Este evento no existe o ya no está disponible'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver todos los eventos' })).toHaveAttribute('href', '/')
  })
})
