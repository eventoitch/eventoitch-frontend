import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import axios from 'axios'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { tokenStore } from '@/shared/api'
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

  it('sin sesion, el inicio manda al login', async () => {
    abrir('/')
    expect(await screen.findByRole('heading', { name: 'Bienvenido' })).toBeInTheDocument()
  })

  it('con sesion, el inicio se muestra dentro del menu lateral', async () => {
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    abrir('/')

    expect(await screen.findByRole('heading', { name: 'Inicio' })).toBeInTheDocument()
    // El BreadcrumbPage de shadcn tambien tiene role="link"; el del menu es el <a>.
    const enlaces = screen.getAllByRole('link', { name: 'Inicio' })
    expect(enlaces.find((enlace) => enlace.tagName === 'A')).toHaveAttribute('href', '/')
    expect(screen.getByRole('navigation', { name: 'breadcrumb' })).toHaveTextContent('Inicio')
    expect(screen.getByRole('button', { name: /ana@itch.edu.mx/ })).toBeInTheDocument()
  })
})
