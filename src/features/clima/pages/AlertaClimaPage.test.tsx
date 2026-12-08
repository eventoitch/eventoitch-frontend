import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http } from '@/shared/api'
import { renderPagina } from '@/test/render'
import { AlertaClimaPage } from './AlertaClimaPage'

const api = new MockAdapter(http)

const agenda = (idAgenda: number, fechaInicio: string, extra: object = {}) => ({
  idAgenda,
  nombreEspacio: 'Explanada',
  fechaInicio,
  fechaFin: null,
  horaInicio: '10:00:00',
  horaFin: '12:00:00',
  ...extra,
})

const evento = (
  idEvento: number,
  titulo: string,
  esAlAireLibre: boolean,
  agendas: object[],
  estado = 'PROGRAMADO',
) => ({
  idEvento,
  titulo,
  descripcion: null,
  cupoMaximo: 50,
  esAlAireLibre,
  estado,
  agendas,
})

const consulta = (extra: object = {}) => ({
  id: 3,
  eventoId: 1,
  fechaEvento: '2026-12-10',
  horaInicio: '10:00:00',
  horaFin: '12:00:00',
  esAlAireLibre: true,
  ciudad: 'Chilpancingo',
  latitud: 17.553,
  longitud: -99.504,
  temperatura: 24.4,
  probabilidadLluvia: 80,
  condicionClimatica: 'Lluvia',
  velocidadViento: 12,
  fechaConsulta: '2026-12-05T15:00:00Z',
  alertaRiesgo: true,
  mensaje: 'Evento en riesgo por condiciones meteorológicas',
  motivosRiesgo: ['Probabilidad de lluvia de 80%'],
  ...extra,
})

const EVENTOS = [
  evento(1, 'Torneo de futbol', true, [agenda(11, '2026-12-10')]),
  evento(2, 'Conferencia de IA', false, [agenda(21, '2026-12-11')]),
  evento(3, 'Feria de ciencias', true, [agenda(31, '2027-01-20')]),
]

async function abrir(eventos: object[] = EVENTOS) {
  api.onGet('/eventos/buscar').reply(200, eventos)
  renderPagina('/panel/clima', <AlertaClimaPage />)
  await screen.findByRole('article', { name: /Torneo de futbol/ })
  return userEvent.setup()
}

const tarjeta = (nombre: string) => screen.getByRole('article', { name: new RegExp(nombre) })

describe('AlertaClimaPage', () => {
  beforeEach(() => {
    api.reset()
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 5, 9, 0))
  })
  afterEach(() => vi.useRealTimers())

  it('lista solo los eventos al aire libre con pronostico disponible', async () => {
    api.onGet('/consultas-clima/eventos/1/ultima').reply(404, { mensaje: 'Sin consultas' })
    await abrir()

    expect(screen.queryByRole('article', { name: /Conferencia de IA/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('article', { name: /Feria de ciencias/ })).not.toBeInTheDocument()
    expect(screen.getByText(/1 programación al aire libre más/)).toBeInTheDocument()
    expect(within(tarjeta('Torneo de futbol')).getByText('10:00 – 12:00')).toBeInTheDocument()
  })

  it('sin eventos en el rango, dice hasta cuando llega el pronostico', async () => {
    api.onGet('/eventos/buscar').reply(200, [EVENTOS[1]])
    renderPagina('/panel/clima', <AlertaClimaPage />)

    expect(
      await screen.findByText(
        'El pronóstico cubre hasta el domingo 20 de diciembre; cuando un evento al aire libre tenga fecha en ese rango, aparecerá aquí.',
      ),
    ).toBeInTheDocument()
  })

  it('consulta el clima de la programacion y muestra el riesgo', async () => {
    api.onGet('/consultas-clima/eventos/1/ultima').reply(404, { mensaje: 'Sin consultas' })
    api.onPost('/consultas-clima').reply(201, consulta())
    const usuario = await abrir()

    await usuario.click(
      within(tarjeta('Torneo de futbol')).getByRole('button', { name: 'Consultar clima' }),
    )

    expect(await within(tarjeta('Torneo de futbol')).findByText('En riesgo')).toBeInTheDocument()
    expect(
      within(tarjeta('Torneo de futbol')).getByText('Probabilidad de lluvia de 80%'),
    ).toBeInTheDocument()
    expect(
      within(tarjeta('Torneo de futbol')).getByRole('button', { name: 'Decidir' }),
    ).toBeInTheDocument()
    expect(JSON.parse(api.history.post[0].data)).toEqual({
      eventoId: 1,
      fecha: '2026-12-10',
      horaInicio: '10:00:00',
      horaFin: '12:00:00',
      esAlAireLibre: true,
    })
  })

  it('muestra la ultima consulta si es del mismo horario', async () => {
    api
      .onGet('/consultas-clima/eventos/1/ultima')
      .reply(
        200,
        consulta({ alertaRiesgo: false, motivosRiesgo: [], condicionClimatica: 'Despejado' }),
      )
    await abrir()

    expect(await within(tarjeta('Torneo de futbol')).findByText('Sin riesgo')).toBeInTheDocument()
    expect(within(tarjeta('Torneo de futbol')).getByText(/Despejado/)).toBeInTheDocument()
    expect(
      within(tarjeta('Torneo de futbol')).getByRole('button', { name: 'Actualizar' }),
    ).toBeInTheDocument()
  })

  it('avisa si el servicio rechaza la consulta', async () => {
    api.onGet('/consultas-clima/eventos/1/ultima').reply(404, { mensaje: 'Sin consultas' })
    api.onPost('/consultas-clima').reply(409, { mensaje: 'El evento 1 está CANCELADO' })
    const usuario = await abrir()

    await usuario.click(
      within(tarjeta('Torneo de futbol')).getByRole('button', { name: 'Consultar clima' }),
    )

    expect(await screen.findByText('El evento 1 está CANCELADO')).toBeInTheDocument()
  })

  describe('decision del organizador', () => {
    const EN_RIESGO = [evento(1, 'Torneo de futbol', true, [agenda(11, '2026-12-10')], 'EN_RIESGO')]

    async function decidir(opcion: string) {
      api.onGet('/consultas-clima/eventos/1/ultima').reply(404, { mensaje: 'Sin consultas' })
      api.onPut('/eventos/1/decision').reply(200, {})
      const usuario = await abrir(EN_RIESGO)
      await usuario.click(
        within(tarjeta('Torneo de futbol')).getByRole('button', { name: 'Decidir' }),
      )
      await usuario.click(
        within(screen.getByRole('dialog')).getByRole('radio', { name: new RegExp(`^${opcion}`) }),
      )
      return usuario
    }

    const cuerpo = () => JSON.parse(api.history.put[0].data)

    it('reprograma la programacion con la fecha y el horario nuevos', async () => {
      const usuario = await decidir('Reprogramar')
      await usuario.click(screen.getByRole('button', { name: 'Elegir fecha' }))
      await usuario.click(screen.getByRole('button', { name: /15 de diciembre/ }))
      await usuario.type(screen.getByLabelText(/^Hora de inicio/), '16:00')
      await usuario.type(screen.getByLabelText(/^Hora de fin/), '18:00')
      await usuario.type(screen.getByLabelText(/^Motivo/), 'Pronóstico de tormenta')
      await usuario.click(screen.getByRole('button', { name: 'Reprogramar evento' }))

      expect(await screen.findByText('Se reprogramó Torneo de futbol')).toBeInTheDocument()
      expect(cuerpo()).toEqual({
        accion: 'REPROGRAMAR',
        agendaId: 11,
        nuevaFechaInicio: '2026-12-15',
        nuevaHoraInicio: '16:00',
        nuevaHoraFin: '18:00',
        motivo: 'Pronóstico de tormenta',
      })
    })

    it('no reprograma sin fecha ni horario', async () => {
      const usuario = await decidir('Reprogramar')
      await usuario.click(screen.getByRole('button', { name: 'Reprogramar evento' }))

      expect(await screen.findByText('Elige la nueva fecha.')).toBeInTheDocument()
      expect(api.history.put).toHaveLength(0)
    })

    it('cancela la programacion con su motivo', async () => {
      const usuario = await decidir('Cancelar')
      await usuario.type(screen.getByLabelText(/^Motivo/), 'Tormenta eléctrica')
      await usuario.click(screen.getByRole('button', { name: 'Cancelar evento' }))

      expect(await screen.findByText('Se canceló Torneo de futbol')).toBeInTheDocument()
      expect(cuerpo()).toEqual({ accion: 'CANCELAR', agendaId: 11, motivo: 'Tormenta eléctrica' })
    })

    it('mantener solo envia la decision', async () => {
      const usuario = await decidir('Mantener')
      await usuario.click(screen.getByRole('button', { name: 'Mantener evento' }))

      expect(await screen.findByText('Se mantuvo Torneo de futbol')).toBeInTheDocument()
      expect(cuerpo()).toEqual({ accion: 'MANTENER', agendaId: 11 })
    })

    it('cambia de ubicacion con el lugar elegido por nombre', async () => {
      api.onGet('/espacios').reply(200, [{ id: 7, nombre: 'Auditorio', permiteReservas: true }])
      const usuario = await decidir('Cambiar ubicación')
      await screen.findByRole('option', { name: 'Auditorio' })
      await usuario.selectOptions(screen.getByLabelText(/^Nuevo lugar/), '7')
      await usuario.click(screen.getByRole('button', { name: 'Cambiar ubicación' }))

      expect(
        await screen.findByText('Se cambió la ubicación de Torneo de futbol'),
      ).toBeInTheDocument()
      expect(cuerpo()).toEqual({ accion: 'CAMBIAR_UBICACION', agendaId: 11, nuevoEspacioId: 7 })
    })
  })
})
