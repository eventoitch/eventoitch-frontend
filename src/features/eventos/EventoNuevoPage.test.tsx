import { screen } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http } from '../../api/http'
import { evento } from '../../test/evento'
import { renderRutas } from '../../test/render'
import { EventoNuevoPage } from './EventoNuevoPage'

const api = new MockAdapter(http)
const CATEGORIAS = [
  { id: 1, nombre: 'Deportivo', descripcion: null, colorIdentificador: null, estatus: 1 },
  { id: 2, nombre: 'Académico', descripcion: null, colorIdentificador: null, estatus: 1 },
]
const montar = () =>
  renderRutas(
    [
      { path: '/eventos/nuevo', element: <EventoNuevoPage /> },
      { path: '/eventos/:id', element: <p>Detalle</p> },
    ],
    '/eventos/nuevo',
  )

async function llenar(usuario: UserEvent) {
  const escribir = (etiqueta: string, valor: string) =>
    usuario.type(screen.getByLabelText(etiqueta), valor)
  await escribir('Título', 'Feria')
  await screen.findByRole('option', { name: 'Académico' })
  await usuario.selectOptions(screen.getByLabelText('Categoría'), '2')
  await escribir('Id del organizador', '3')
  await escribir('Cupo máximo', '50')
  await escribir('Id del espacio', '4')
  await escribir('Fecha de inicio', '2027-03-01')
  await escribir('Hora de inicio', '09:00')
  await escribir('Hora final', '11:00')
}

describe('EventoNuevoPage', () => {
  beforeEach(() => {
    api.reset()
    api.onGet('/api/categorias').reply(200, CATEGORIAS)
  })

  it('valida los campos sin enviar', async () => {
    const { usuario } = montar()

    await usuario.click(screen.getByRole('button', { name: 'Crear evento' }))

    expect(await screen.findByText('Escribe el título')).toBeInTheDocument()
    expect(api.history.post).toHaveLength(0)
  })

  it('envia la ruta y el cuerpo de EventoRequestDTO y abre el detalle', async () => {
    api.onPost('/api/evento/save').reply(201, evento({ idEvento: 15 }))
    const { usuario, router } = montar()

    await llenar(usuario)
    await usuario.click(screen.getByRole('button', { name: 'Crear evento' }))

    expect(await screen.findByText('Detalle')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/eventos/15')
    expect(JSON.parse(api.history.post[0].data)).toEqual({
      titulo: 'Feria',
      ciclo: '2027-1',
      categoriaId: 2,
      organizadorId: 3,
      cupoMaximo: 50,
      esAlAireLibre: false,
      programaciones: [
        { espacioId: 4, fechaInicio: '2027-03-01', horaInicio: '09:00', horaFin: '11:00' },
      ],
    })
  })

  it('sugiere el ciclo por la fecha y manda AAAA-periodo; respeta la eleccion manual', async () => {
    const { usuario } = montar()
    const ciclo = () => screen.getByLabelText('Ciclo') as HTMLSelectElement
    const fecha = screen.getByLabelText('Fecha de inicio')

    await usuario.type(fecha, '2027-09-10')
    expect(ciclo().value).toBe('2')
    expect(screen.getByRole('option', { name: 'Agosto – Diciembre 2027' })).toBeInTheDocument()

    await usuario.selectOptions(ciclo(), '1')
    await usuario.clear(fecha)
    await usuario.type(fecha, '2027-10-10')
    expect(ciclo().value).toBe('1')
  })

  it('muestra el mensaje del servidor si hay traslape', async () => {
    api.onPost('/api/evento/save').reply(409, { mensaje: 'Agenda: el espacio ya esta ocupado' })
    const { usuario } = montar()

    await llenar(usuario)
    await usuario.click(screen.getByRole('button', { name: 'Crear evento' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('el espacio ya esta ocupado')
  })
})
