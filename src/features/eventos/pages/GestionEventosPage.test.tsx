import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http, tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import { GestionEventosPage } from './GestionEventosPage'

const api = new MockAdapter(http)

const evento = {
  idEvento: 5,
  titulo: 'Feria de ciencias',
  descripcion: null,
  categoriaId: 1,
  cupoMaximo: 50,
  esAlAireLibre: false,
  estado: 'PROGRAMADO',
  agendas: [],
}

async function abrir() {
  api.onGet('/eventos/buscar').reply(200, [evento])
  api.onGet('/categorias').reply(200, [{ id: 1, nombre: 'Deportivo' }])
  renderPagina('/panel/eventos', <GestionEventosPage />)
  await screen.findByRole('row', { name: /Feria de ciencias/ })
  return userEvent.setup()
}

const campo = (etiqueta: string) =>
  within(screen.getByRole('dialog')).getByLabelText(new RegExp(`^${etiqueta}\\*?$`))

describe('GestionEventosPage', () => {
  beforeEach(() => {
    api.reset()
    tokenStore.set(jwtDePrueba({ ...CLAIMS_ESTUDIANTE, rol: 'ORGANIZADOR' }))
  })
  afterEach(() => {
    tokenStore.set(null)
    vi.useRealTimers()
  })

  it('crea un evento con su programacion y ciclo, sin organizador', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2027, 1, 1, 9, 0))
    const usuario = await abrir()
    api.onPost('/eventos/save').reply(201, {})

    await usuario.click(screen.getByRole('button', { name: 'Nuevo evento' }))
    await usuario.type(campo('Título'), 'Torneo')
    await usuario.selectOptions(await screen.findByLabelText(/^Categoría/), '1')
    await usuario.type(campo('Cupo máximo'), '20')
    await usuario.type(campo('Id del lugar'), '3')
    await usuario.click(campo('Fecha'))
    await usuario.click(screen.getByRole('button', { name: /10 de febrero/ }))
    await usuario.type(campo('Inicio'), '10:00')
    await usuario.type(campo('Fin'), '12:00')
    expect(screen.queryByLabelText(/Id del organizador/)).not.toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Crear evento' }))

    expect(await screen.findByText('Se creó "Torneo"')).toBeInTheDocument()
    expect(JSON.parse(api.history.post[0].data)).toMatchObject({
      titulo: 'Torneo',
      categoriaId: 1,
      cupoMaximo: 20,
      ciclo: '2027-1',
      programaciones: [
        { espacioId: 3, fechaInicio: '2027-02-10', horaInicio: '10:00', horaFin: '12:00' },
      ],
    })
  })

  it('pide confirmacion antes de cancelar un evento', async () => {
    const usuario = await abrir()
    api.onPut('/eventos/5/decision').reply(200, {})

    await usuario.click(screen.getByRole('button', { name: 'Acciones de Feria de ciencias' }))
    await usuario.click(await screen.findByRole('menuitem', { name: 'Cancelar evento' }))
    expect(api.history.put).toHaveLength(0)
    await usuario.click(screen.getByRole('button', { name: 'Sí, cancelar evento' }))

    expect(await screen.findByText('Se canceló el evento')).toBeInTheDocument()
    expect(JSON.parse(api.history.put[0].data)).toEqual({ accion: 'CANCELAR' })
  })
})
