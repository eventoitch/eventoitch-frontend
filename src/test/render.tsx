import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RolProvider } from '../roles/RolProvider'
import type { Rol } from '../roles/roles'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'

/** Monta rutas con un QueryClient nuevo y sin reintentos. */
export function renderRutas(rutas: RouteObject[], inicial = '/', rol: Rol = 'ORGANIZADOR') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const router = createMemoryRouter(rutas, { initialEntries: [inicial] })
  render(
    <QueryClientProvider client={queryClient}>
      <RolProvider rolInicial={rol}>
        <RouterProvider router={router} />
      </RolProvider>
    </QueryClientProvider>,
  )
  return { router, usuario: userEvent.setup() }
}
