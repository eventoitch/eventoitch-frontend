import { screen, waitFor, within } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import { http } from '../../api/http'
import { renderRutas } from '../../test/render'
import type { EventoEstudiante, Inscrito } from './api'
import { AsistenciaPage } from './AsistenciaPage'

const api = new MockAdapter(http)
const montar = (inicial = '/asistencia') =>
  renderRutas([{ path: '/asistencia', element: <AsistenciaPage /> }], inicial)

const avance = {
  diasAsistidos: 1,
  diasDelEvento: 2,
  porcentaje: 50,
  porcentajeMinimo: 70,
  cumple: false,
  definitivo: false,
}
const inscrito: Inscrito = {
  ...avance,
  id: 20,
  eventoId: 1,
  estudianteId: 7,
  estado: 'INSCRITO',
  registros: [{ fecha: '2027-03-01', horaEntrada: '09:05:00', metodo: 'MANUAL' }],
}
const delEstudiante: EventoEstudiante = {
  ...avance,
  inscripcionId: 20,
  eventoId: 1,
  titulo: 'Feria',
  ciclo: '2027-1',
  estadoEvento: 'PROGRAMADO',
  dias: [
    { fecha: '2027-03-01', situacion: 'PRESENTE' },
    { fecha: '2027-03-02', situacion: 'PENDIENTE' },
  ],
}
const conEvento = (inscritos: Inscrito[] = [inscrito]) => {
  api.onGet('/api/asistencia/evento/1/resumen').reply(200, { eventoId: 1, totalAsistentes: 1 })
  api.onGet('/api/asistencia/evento/1/inscritos').reply(200, inscritos)
}
const formulario = () => within(screen.getByRole('form', { name: 'Registrar asistencia' }))

describe('AsistenciaPage', () => {
  beforeEach(() => api.reset())

  it('muestra la carga, el resumen y los inscritos con su asistencia por dia', async () => {
    conEvento()
    montar('/asistencia?evento=1')

    expect(screen.getAllByRole('status')).toHaveLength(2)
    expect(await screen.findByText('Asistentes: 1')).toBeInTheDocument()
    expect(await screen.findByText('2027-03-01 09:05 (MANUAL)')).toBeInTheDocument()
    const delServicio = api.history.get.filter((g) => g.url?.startsWith('/api/asistencia'))
    expect(delServicio.map((g) => `${g.baseURL}${g.url}`).sort()).toEqual([
      '/api/asistencia/evento/1/inscritos',
      '/api/asistencia/evento/1/resumen',
    ])
  })

  it('muestra el estado sin inscritos', async () => {
    conEvento([])
    montar('/asistencia?evento=1')

    expect(await screen.findByText('El evento no tiene inscritos')).toBeInTheDocument()
  })

  it('muestra el error de los inscritos sin perder el resumen', async () => {
    api.onGet('/api/asistencia/evento/1/resumen').reply(200, { eventoId: 1, totalAsistentes: 0 })
    api
      .onGet('/api/asistencia/evento/1/inscritos')
      .reply(503, { message: 'El servicio de Inscripciones no responde' })
    montar('/asistencia?evento=1')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El servicio de Inscripciones no responde',
    )
    expect(await screen.findByText('Asistentes: 0')).toBeInTheDocument()
  })

  it('consulta por estudiante y muestra cada dia', async () => {
    api.onGet('/api/asistencia/estudiante/7').reply(200, [delEstudiante])
    const { usuario } = montar()

    await usuario.type(screen.getByLabelText('Consultar estudiante (id)'), '7')
    await usuario.click(screen.getAllByRole('button', { name: 'Consultar' })[1])

    expect(await screen.findByText('2027-03-02: PENDIENTE')).toBeInTheDocument()
    expect(api.history.get.find((g) => g.url?.startsWith('/api/asistencia/estudiante'))?.url).toBe(
      '/api/asistencia/estudiante/7',
    )
  })

  it('muestra vacio y error en la consulta por estudiante', async () => {
    api.onGet('/api/asistencia/estudiante/7').reply(200, [])
    api.onGet('/api/asistencia/estudiante/8').reply(403, { mensaje: 'No permitido' })

    montar('/asistencia?estudiante=7')
    expect(
      await screen.findByText('El estudiante no está inscrito en ningún evento'),
    ).toBeInTheDocument()

    montar('/asistencia?estudiante=8')
    expect(await screen.findByRole('alert')).toHaveTextContent('No permitido')
  })

  it('exige identificar la inscripcion y el codigo si es QR', async () => {
    const { usuario } = montar()
    const form = formulario()

    await usuario.type(form.getByLabelText('Id del estudiante'), '7')
    await usuario.selectOptions(form.getByLabelText('Método'), 'QR')
    await usuario.click(form.getByRole('button', { name: 'Registrar' }))

    expect(
      await form.findByText('Escribe la inscripción, o bien el evento y el estudiante'),
    ).toBeInTheDocument()
    expect(form.getByText('Escribe el código del QR')).toBeInTheDocument()
    expect(api.history.post).toHaveLength(0)
  })

  it('envia la fecha como AAAA-MM-DD y recarga el evento consultado', async () => {
    conEvento()
    api.onPost('/api/asistencia/registrar').reply(201, { idAsistencia: 1, fecha: '2027-03-02' })
    const { usuario } = montar('/asistencia?evento=1')
    await screen.findByRole('table')
    const form = formulario()

    await usuario.type(form.getByLabelText('Id del estudiante'), '7')
    await usuario.type(form.getByLabelText('Fecha (opcional)'), '2027-03-02')
    await usuario.click(form.getByRole('button', { name: 'Registrar' }))

    expect(
      await form.findByText('Asistencia registrada para el día 2027-03-02'),
    ).toBeInTheDocument()
    expect(api.history.post[0].url).toBe('/api/asistencia/registrar')
    expect(JSON.parse(api.history.post[0].data)).toEqual({
      eventoId: 1,
      estudianteId: 7,
      metodoValidacion: 'MANUAL',
      fecha: '2027-03-02',
    })
    await waitFor(() =>
      expect(api.history.get.filter((g) => g.url?.startsWith('/api/asistencia'))).toHaveLength(4),
    )
  })

  it('con QR e inscripcion omite evento, estudiante y fecha vacia', async () => {
    api.onPost('/api/asistencia/registrar').reply(409, { mensaje: 'El código ya fue usado' })
    const { usuario } = montar()
    const form = formulario()

    await usuario.type(form.getByLabelText('Id de inscripción'), '20')
    await usuario.selectOptions(form.getByLabelText('Método'), 'QR')
    await usuario.type(form.getByLabelText('Código del QR'), 'abc123')
    await usuario.click(form.getByRole('button', { name: 'Registrar' }))

    expect(await form.findByRole('alert')).toHaveTextContent('El código ya fue usado')
    expect(JSON.parse(api.history.post[0].data)).toEqual({
      inscripcionId: 20,
      metodoValidacion: 'QR',
      codigoHash: 'abc123',
    })
  })
})
