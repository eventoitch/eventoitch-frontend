import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http, tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import { InscripcionesGestionPage } from './InscripcionesGestionPage'

const api = new MockAdapter(http)

const evento = {
  idEvento: 3,
  titulo: 'Taller de React',
  descripcion: null,
  cupoMaximo: 2,
  esAlAireLibre: false,
  estado: 'PROGRAMADO',
  agendas: [],
}

const inscripcion = (id: number, estudianteId: number, estado: string) => ({
  id,
  eventoId: 3,
  estudianteId,
  fechaInscripcion: '2026-11-16T10:30:00',
  estado,
})

const persona = (id: number, nombre: string) => ({
  id,
  nombre,
  apellidos: 'López',
  numeroControl: `2152000${id}`,
  email: `${nombre.toLowerCase()}@itch.edu.mx`,
  telefono: null,
  fotografia: null,
  tipoUsuario: 'ESTUDIANTE',
})

async function abrir() {
  api.onGet('/eventos/buscar').reply(200, [evento])
  api
    .onGet('/inscripciones/evento/3')
    .reply(200, [
      inscripcion(10, 7, 'INSCRITO'),
      inscripcion(11, 8, 'EN_LISTA_ESPERA'),
      inscripcion(12, 9, 'CANCELADO'),
    ])
  api.onGet('/usuarios/7').reply(200, persona(7, 'Ana'))
  api.onGet('/usuarios/8').reply(200, persona(8, 'Luis'))
  api.onGet('/usuarios/9').reply(403)
  renderPagina('/panel/inscripciones', <InscripcionesGestionPage />)
  const usuario = userEvent.setup()
  await usuario.selectOptions(await screen.findByRole('combobox', { name: 'Evento' }), '3')
  await screen.findByText('Ana López')
  return usuario
}

describe('InscripcionesGestionPage', () => {
  beforeEach(() => {
    api.reset()
    tokenStore.set(jwtDePrueba({ ...CLAIMS_ESTUDIANTE, usuarioId: 1, rol: 'ORGANIZADOR' }))
  })
  afterEach(() => tokenStore.set(null))

  it('lista los inscritos del evento con su nombre, o el id si no se puede consultar', async () => {
    await abrir()

    expect(screen.getByText('Luis López')).toBeInTheDocument()
    expect(await screen.findByText('Usuario #9')).toBeInTheDocument()
    expect(screen.getByText(/1 inscritos de 2 lugares · 1 en lista de espera/)).toBeInTheDocument()
  })

  it('filtra por estado', async () => {
    const usuario = await abrir()

    await usuario.click(screen.getByRole('radio', { name: 'Lista de espera' }))

    expect(screen.getByText('Luis López')).toBeInTheDocument()
    expect(screen.queryByText('Ana López')).not.toBeInTheDocument()
  })

  it('pasa a inscrito a quien esta en lista de espera', async () => {
    const usuario = await abrir()
    api.onPut('/inscripciones/11').reply(200, inscripcion(11, 8, 'INSCRITO'))

    const fila = screen.getByRole('row', { name: /Luis López/ })
    await usuario.click(within(fila).getByRole('button', { name: /Acciones/ }))
    await usuario.click(await screen.findByRole('menuitem', { name: 'Pasar a inscrito' }))

    expect(await screen.findByText('La inscripción quedó como Inscrito')).toBeInTheDocument()
    expect(JSON.parse(api.history.put[0].data)).toEqual({ estado: 'INSCRITO' })
  })

  it('cancela con confirmacion y muestra el error del servicio', async () => {
    const usuario = await abrir()
    api.onDelete('/inscripciones/10').reply(404, {
      status: 404,
      mensaje: 'La inscripcion no existe con el ID: 10',
    })

    const fila = screen.getByRole('row', { name: /Ana López/ })
    await usuario.click(within(fila).getByRole('button', { name: /Acciones/ }))
    await usuario.click(await screen.findByRole('menuitem', { name: 'Cancelar inscripción' }))
    await usuario.click(await screen.findByRole('button', { name: 'Sí, cancelar' }))

    expect(await screen.findByText('La inscripcion no existe con el ID: 10')).toBeInTheDocument()
  })
})
