import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { hoyLocal } from '@/features/eventos'
import { http, tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import { AsistenciaPage } from './AsistenciaPage'

const api = new MockAdapter(http)

const evento = {
  idEvento: 5,
  titulo: 'Feria',
  descripcion: null,
  cupoMaximo: 50,
  esAlAireLibre: false,
  estado: 'PROGRAMADO',
  agendas: [
    {
      idAgenda: 9,
      nombreEspacio: 'Auditorio',
      fechaInicio: hoyLocal(),
      fechaFin: null,
      horaInicio: '10:00:00',
      horaFin: '12:00:00',
    },
  ],
}

const avance = {
  diasAsistidos: 0,
  diasDelEvento: 1,
  porcentaje: 0,
  porcentajeMinimo: 80,
  cumple: false,
  definitivo: false,
}

describe('AsistenciaPage', () => {
  beforeEach(() => {
    api.reset()
    api.onGet('/eventos/buscar').reply(200, [evento])
  })
  afterEach(() => tokenStore.set(null))

  it('registra hoy a un inscrito', async () => {
    tokenStore.set(jwtDePrueba({ ...CLAIMS_ESTUDIANTE, rol: 'ORGANIZADOR' }))
    api
      .onGet('/asistencias/evento/5/inscritos')
      .reply(200, [{ ...avance, id: 31, estudianteId: 7, registros: [] }])
    api.onPost('/asistencias/registrar').reply(201, {})
    renderPagina('/panel/asistencia', <AsistenciaPage />)
    const usuario = userEvent.setup()

    await usuario.click(await screen.findByRole('button', { name: 'Ver inscritos' }))
    await usuario.click(
      await screen.findByRole('button', { name: 'Registrar hoy al estudiante 7' }),
    )

    expect(await screen.findByText('Asistencia registrada')).toBeInTheDocument()
    expect(JSON.parse(api.history.post[0].data)).toEqual({
      inscripcionId: 31,
      metodoValidacion: 'MANUAL',
    })
  })

  it('el docente no tiene la pestaña de registro', () => {
    tokenStore.set(jwtDePrueba({ ...CLAIMS_ESTUDIANTE, rol: 'DOCENTE' }))
    renderPagina('/panel/asistencia', <AsistenciaPage />)

    expect(screen.queryByRole('tab', { name: 'Hoy' })).not.toBeInTheDocument()
  })

  it.each([
    ['DOCENTE', false],
    ['ORGANIZADOR', true],
  ])('%s puede corregir registros: %s', async (rol, puede) => {
    tokenStore.set(jwtDePrueba({ ...CLAIMS_ESTUDIANTE, rol }))
    api.onGet('/asistencias/evento/5/inscritos').reply(200, [])
    api
      .onGet('/asistencias/evento/5')
      .reply(200, [{ idAsistencia: 1, estudianteId: 7, fecha: hoyLocal(), asistio: true }])
    renderPagina('/panel/asistencia', <AsistenciaPage />)
    const usuario = userEvent.setup()

    await usuario.click(screen.getByRole('tab', { name: 'Por evento' }))
    await screen.findByRole('option', { name: 'Feria' })
    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Evento' }), '5')
    await screen.findByText('Presente')

    expect(screen.queryByRole('button', { name: 'Marcar falta' }) !== null).toBe(puede)
  })
})
