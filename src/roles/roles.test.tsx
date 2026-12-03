import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { rutas } from '../app/rutas'
import { http } from '../api/http'
import { modulosDe, puedeVer } from '../app/modulos'
import { RolProvider } from './RolProvider'
import type { Rol } from './roles'

const api = new MockAdapter(http)

// jsdom no trae matchMedia; la barra lateral lo usa para detectar el movil.
beforeAll(() => {
  window.matchMedia = (consulta: string) =>
    ({
      matches: false,
      media: consulta,
      addEventListener: () => {},
      removeEventListener: () => {},
    }) as unknown as MediaQueryList
})

const montar = (rol: Rol, inicial: string) => {
  api.onAny().reply(200, [])
  const router = createMemoryRouter(rutas, { initialEntries: [inicial] })
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <RolProvider rolInicial={rol}>
        <RouterProvider router={router} />
      </RolProvider>
    </QueryClientProvider>,
  )
  return router
}

describe('permisos por rol (propuesta)', () => {
  it('el publico solo ve el catalogo de eventos', () => {
    expect(modulosDe('PUBLICO').map((m) => m.ruta)).toEqual(['/eventos'])
  })

  it('el estudiante ve QR, constancias, inscripciones y asistencia propia, no la gestion', () => {
    const rutasEstudiante = modulosDe('ESTUDIANTE').map((m) => m.ruta)
    expect(rutasEstudiante).toEqual(
      expect.arrayContaining(['/qr', '/constancias', '/mis-inscripciones', '/mi-asistencia']),
    )
    expect(puedeVer('ESTUDIANTE', '/agenda')).toBe(false)
    expect(puedeVer('INVITADO', '/qr')).toBe(false)
  })

  it('el docente consulta asistencia; solo organizador y admin gestionan agenda', () => {
    expect(puedeVer('DOCENTE', '/asistencia')).toBe(true)
    expect(puedeVer('DOCENTE', '/agenda')).toBe(false)
    expect(puedeVer('ORGANIZADOR', '/agenda')).toBe(true)
    expect(puedeVer('ORGANIZADOR', '/usuarios')).toBe(false)
    expect(puedeVer('ADMINISTRADOR', '/usuarios')).toBe(true)
  })

  it('una ruta sin permiso redirige a la entrada del rol', async () => {
    const router = montar('ESTUDIANTE', '/agenda')
    expect(await screen.findByRole('heading', { name: 'Inicio' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
  })

  it('el menu solo muestra los modulos del rol', async () => {
    montar('DOCENTE', '/')
    await screen.findByRole('heading', { name: 'Inicio' })
    const menu = within(document.querySelector<HTMLElement>('[data-sidebar="content"]')!)
    expect(menu.getByRole('link', { name: /Asistencia/ })).toBeInTheDocument()
    expect(menu.queryByRole('link', { name: /Agenda/ })).not.toBeInTheDocument()
    expect(menu.queryByRole('link', { name: /Usuarios y roles/ })).not.toBeInTheDocument()
  })
})
