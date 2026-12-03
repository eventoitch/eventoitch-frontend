import { screen, waitFor, within } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import { http } from '../../api/http'
import { evento } from '../../test/evento'
import { renderRutas } from '../../test/render'
import { EventoDetallePage } from './EventoDetallePage'

const api = new MockAdapter(http)
const montar = () =>
  renderRutas([{ path: '/eventos/:id', element: <EventoDetallePage /> }], '/eventos/1')

const formulario = async (nombre: string) =>
  within(await screen.findByRole('form', { name: nombre }))

describe('EventoDetallePage', () => {
  beforeEach(() => {
    api.reset()
    api
      .onGet('/api/categorias')
      .reply(200, [
        { id: 2, nombre: 'Académico', descripcion: null, colorIdentificador: null, estatus: 1 },
      ])
  })
  afterEach(() => vi.restoreAllMocks())

  it('muestra la carga y despues los datos', async () => {
    api.onGet('/api/evento/1').reply(200, evento())
    montar()

    expect(screen.getByRole('status')).toHaveTextContent('Cargando')
    expect(await screen.findByRole('heading', { name: 'Feria de ciencias' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '09:00 - 11:00' })).toBeInTheDocument()
  })

  it('muestra el estado sin programaciones', async () => {
    api.onGet('/api/evento/1').reply(200, evento({ agendas: [] }))
    montar()

    expect(await screen.findByText('Sin programaciones')).toBeInTheDocument()
  })

  it('avisa si el servidor no pudo consultar Agenda', async () => {
    api.onGet('/api/evento/1').reply(200, evento({ agendas: null }))
    montar()

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo consultar la agenda')
  })

  it('muestra el mensaje del error', async () => {
    api.onGet('/api/evento/1').reply(404, { mensaje: 'Evento no encontrado: 1' })
    montar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Evento no encontrado: 1')
  })

  it('no ofrece cambios en un evento cancelado', async () => {
    api.onGet('/api/evento/1').reply(200, evento({ estado: 'CANCELADO' }))
    montar()

    await screen.findByRole('heading', { name: 'Feria de ciencias' })
    expect(screen.queryByRole('form')).not.toBeInTheDocument()
  })

  it('edita con PUT y vuelve a leer el evento', async () => {
    api.onGet('/api/evento/1').reply(200, evento())
    api.onPut('/api/evento/1').reply(200, evento())
    const { usuario } = montar()
    const form = await formulario('Editar evento')

    await usuario.clear(form.getByLabelText('Cupo máximo'))
    await usuario.type(form.getByLabelText('Cupo máximo'), '80')
    await usuario.clear(form.getByLabelText('Descripción'))
    await usuario.click(form.getByRole('button', { name: 'Guardar cambios' }))

    expect(await form.findByText('Cambios guardados')).toBeInTheDocument()
    expect(JSON.parse(api.history.put[0].data)).toEqual({
      titulo: 'Feria de ciencias',
      descripcion: '',
      ciclo: '2027-1',
      categoriaId: 2,
      cupoMaximo: 80,
    })
    expect(api.history.get.filter((r) => r.url === '/api/evento/1')).toHaveLength(2)
  })

  it('valida la edicion', async () => {
    api.onGet('/api/evento/1').reply(200, evento())
    const { usuario } = montar()
    const form = await formulario('Editar evento')

    await usuario.clear(form.getByLabelText('Título'))
    await usuario.click(form.getByRole('button', { name: 'Guardar cambios' }))

    expect(await form.findByText('Escribe el título')).toBeInTheDocument()
    expect(api.history.put).toHaveLength(0)
  })

  it('agrega una programacion', async () => {
    api.onGet('/api/evento/1').reply(200, evento())
    api.onPost('/api/evento/1/programacion').reply(201, evento())
    const { usuario } = montar()
    const form = await formulario('Agregar programación')

    await usuario.type(form.getByLabelText('Id del espacio'), '5')
    await usuario.type(form.getByLabelText('Fecha de inicio'), '2027-04-01')
    await usuario.type(form.getByLabelText('Hora de inicio'), '10:00')
    await usuario.type(form.getByLabelText('Hora final'), '12:00')
    await usuario.click(form.getByRole('button', { name: 'Agregar programación' }))

    await waitFor(() => expect(api.history.post).toHaveLength(1))
    expect(api.history.post[0].url).toBe('/api/evento/1/programacion')
    expect(JSON.parse(api.history.post[0].data)).toEqual({
      espacioId: 5,
      fechaInicio: '2027-04-01',
      horaInicio: '10:00',
      horaFin: '12:00',
    })
  })

  it('la decision exige los campos de la accion y envia solo esos', async () => {
    api.onGet('/api/evento/1').reply(200, evento())
    api.onPut('/api/evento/1/decision').reply(200, evento())
    const { usuario } = montar()
    const form = await formulario('Decisión del organizador')
    const enviar = () => usuario.click(form.getByRole('button', { name: 'Registrar decisión' }))

    await usuario.selectOptions(form.getByLabelText('Acción'), 'CAMBIAR_UBICACION')
    await enviar()
    expect(await form.findByText('Campo obligatorio')).toBeInTheDocument()
    expect(api.history.put).toHaveLength(0)

    await usuario.type(form.getByLabelText('Id del nuevo espacio'), '6')
    await usuario.type(form.getByLabelText('Motivo (opcional)'), 'Lluvia')
    await enviar()

    expect(await form.findByText('Decisión registrada')).toBeInTheDocument()
    expect(JSON.parse(api.history.put[0].data)).toEqual({
      accion: 'CAMBIAR_UBICACION',
      nuevoEspacioId: 6,
      motivo: 'Lluvia',
    })
  })

  it('marca en riesgo y muestra el error si se rechaza', async () => {
    api.onGet('/api/evento/1').reply(200, evento())
    api.onPut('/api/evento/1/en-riesgo').reply(409, { mensaje: 'No se puede modificar' })
    const { usuario } = montar()

    await usuario.click(await screen.findByRole('button', { name: 'Marcar en riesgo' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No se puede modificar')
    expect(api.history.put[0].url).toBe('/api/evento/1/en-riesgo')
  })

  it('finaliza solo si se confirma', async () => {
    api.onGet('/api/evento/1').reply(200, evento())
    api.onPut('/api/evento/1/finalizar').reply(200, evento({ estado: 'FINALIZADO' }))
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false)
    const { usuario } = montar()
    const boton = await screen.findByRole('button', { name: 'Finalizar evento' })

    await usuario.click(boton)
    expect(api.history.put).toHaveLength(0)

    confirmar.mockReturnValue(true)
    await usuario.click(boton)
    await waitFor(() => expect(api.history.put[0]?.url).toBe('/api/evento/1/finalizar'))
  })
})
