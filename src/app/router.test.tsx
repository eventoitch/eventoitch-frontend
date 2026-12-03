import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import axios from 'axios'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { rutas } from './router'

function abrir(ruta: string) {
  const router = createMemoryRouter(rutas, { initialEntries: [ruta] })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

describe('router', () => {
  const api = new MockAdapter(axios)
  beforeEach(() => api.onPost('/api/v1/auth/refresh').reply(401))
  afterEach(() => api.reset())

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
})
