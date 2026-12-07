import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import axios from 'axios'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { http, tokenStore } from '@/shared/api'
import { TooltipProvider } from '@/shared/ui/tooltip'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { rutas } from './router'

function abrir(ruta: string) {
  const router = createMemoryRouter(rutas, { initialEntries: [ruta] })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <TooltipProvider>
        <RouterProvider router={router} />
      </TooltipProvider>
    </QueryClientProvider>,
  )
}

describe('router', () => {
  const api = new MockAdapter(axios)
  beforeEach(() => api.onPost('/api/v1/auth/refresh').reply(401))
  afterEach(() => {
    api.reset()
    tokenStore.set(null)
  })

  it('abre el login', async () => {
    abrir('/login')
    expect(await screen.findByRole('heading', { name: 'Bienvenido' })).toBeInTheDocument()
  })

  it('abre el registro', async () => {
    abrir('/registro')
    expect(await screen.findByRole('heading', { name: 'Crea tu cuenta' })).toBeInTheDocument()
  })

  it('sin sesion, el panel manda al login', async () => {
    abrir('/panel')
    expect(await screen.findByRole('heading', { name: 'Bienvenido' })).toBeInTheDocument()
  })

  it('con sesion, el panel se muestra dentro del menu lateral', async () => {
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    abrir('/panel')

    expect(await screen.findByRole('heading', { name: 'Inicio' })).toBeInTheDocument()
    // El BreadcrumbPage de shadcn tambien tiene role="link"; el del menu es el <a>.
    const enlaces = screen.getAllByRole('link', { name: 'Inicio' })
    expect(enlaces.find((enlace) => enlace.tagName === 'A')).toHaveAttribute('href', '/panel')
    expect(screen.getByRole('navigation', { name: 'breadcrumb' })).toHaveTextContent('Inicio')
    expect(screen.getByRole('button', { name: /ana@itch.edu.mx/ })).toBeInTheDocument()
  })

  it('el menu de la cuenta muestra el nombre y pide la fotografia del perfil', async () => {
    const usuarios = new MockAdapter(http)
    usuarios.onGet('/usuarios/me').reply(200, {
      id: 7,
      nombre: 'Ana',
      apellidos: 'López Ramírez',
      numeroControl: '21520001',
      email: 'ana@itch.edu.mx',
      telefono: null,
      fotografia: 'ana.png',
      tipoUsuario: 'ESTUDIANTE',
    })
    usuarios.onGet('/usuarios/7/fotografia').reply(200, new Blob(['png'], { type: 'image/png' }))
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    abrir('/panel')

    expect(
      await screen.findByRole('button', { name: /Ana López Ramírez.*ana@itch.edu.mx/ }),
    ).toBeInTheDocument()
    await vi.waitFor(() =>
      expect(usuarios.history.get.map((peticion) => peticion.url)).toContain(
        '/usuarios/7/fotografia',
      ),
    )
    usuarios.restore()
  })

  it('"Mi perfil" del menu de la cuenta abre el perfil en un modal', async () => {
    const usuarios = new MockAdapter(http)
    usuarios.onGet('/usuarios/me').reply(200, {
      id: 7,
      nombre: 'Ana',
      apellidos: 'López Ramírez',
      numeroControl: '21520001',
      email: 'ana@itch.edu.mx',
      telefono: null,
      fotografia: null,
      tipoUsuario: 'ESTUDIANTE',
    })
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    abrir('/panel')
    const usuario = userEvent.setup()

    await usuario.click(await screen.findByRole('button', { name: /Ana López Ramírez/ }))
    await usuario.click(await screen.findByRole('menuitem', { name: 'Mi perfil' }))

    expect(await screen.findByRole('dialog', { name: 'Ana López Ramírez' })).toBeInTheDocument()
    usuarios.restore()
  })

  it('sin sesion, "/" muestra el catalogo con iniciar sesion y crear cuenta', async () => {
    const eventos = new MockAdapter(http)
    eventos.onGet('/eventos/buscar').reply(200, [])
    abrir('/')

    expect(
      await screen.findByRole('heading', { name: 'Encuentra tu próximo evento' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Crear cuenta' })).toHaveAttribute('href', '/registro')
    eventos.restore()
  })

  it('con sesion, "/" muestra el catalogo con el acceso al panel', async () => {
    const eventos = new MockAdapter(http)
    eventos.onGet('/eventos/buscar').reply(200, [])
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    abrir('/')

    expect(
      await screen.findByRole('heading', { name: 'Encuentra tu próximo evento' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir a mi panel' })).toHaveAttribute('href', '/panel')
    expect(screen.queryByRole('link', { name: 'Iniciar sesión' })).not.toBeInTheDocument()
    eventos.restore()
  })

  it('el detalle de un evento es publico', async () => {
    const eventos = new MockAdapter(http)
    eventos.onGet('/eventos/5').reply(200, {
      idEvento: 5,
      titulo: 'Hackathon',
      descripcion: null,
      cupoMaximo: 60,
      esAlAireLibre: false,
      estado: 'PROGRAMADO',
      agendas: null,
    })
    abrir('/eventos/5')

    expect(await screen.findByRole('heading', { level: 1, name: 'Hackathon' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toBeInTheDocument()
    eventos.restore()
  })

  it('el menu muestra todos los modulos y marca con candado los de otro rol', async () => {
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    abrir('/panel')

    expect(await screen.findByText('Mi actividad')).toBeInTheDocument()
    expect(screen.getByText('Administración')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Agenda, de otro rol' })).toHaveAttribute(
      'href',
      '/panel/agenda',
    )
    expect(screen.getByRole('link', { name: 'Mis inscripciones' })).toBeInTheDocument()
  })

  it('un modulo de otro rol se abre con un aviso de para quien es', async () => {
    const usuarios = new MockAdapter(http)
    usuarios.onGet('/usuarios').reply(403, { mensaje: 'Acceso denegado' })
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    abrir('/panel/usuarios')

    expect(await screen.findByRole('heading', { name: 'Usuarios y roles' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Este módulo es para Administrador. Tu cuenta es de Estudiante: puedes verlo, pero el servidor rechazará las acciones que no te corresponden.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Buscar usuarios' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'breadcrumb' })).toHaveTextContent(
      'Usuarios y roles',
    )
    usuarios.restore()
  })

  it('un modulo permitido que aun no tiene pantalla dice que esta en construccion', async () => {
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    abrir('/panel/notificaciones')

    expect(await screen.findByRole('heading', { name: 'Notificaciones' })).toBeInTheDocument()
    expect(screen.getByText('En construcción')).toBeInTheDocument()
    expect(screen.getByText('Falta el servicio de notificaciones.')).toBeInTheDocument()
  })
})
