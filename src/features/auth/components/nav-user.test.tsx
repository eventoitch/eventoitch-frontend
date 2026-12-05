import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http, tokenStore } from '@/shared/api'
import { SidebarProvider } from '@/shared/ui/sidebar'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import { NavUser } from './nav-user'

describe('NavUser', () => {
  it('muestra la cuenta y cierra la sesion desde su menu', async () => {
    const api = new MockAdapter(http)
    api.onPost('/auth/logout').reply(204)
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    renderPagina(
      '/',
      <SidebarProvider>
        <NavUser />
      </SidebarProvider>,
    )
    const usuario = userEvent.setup()

    await usuario.click(screen.getByRole('button', { name: /ana@itch.edu.mx/ }))
    expect(screen.getAllByText('Estudiante').length).toBeGreaterThan(0)
    await usuario.click(await screen.findByRole('menuitem', { name: 'Cerrar sesión' }))

    expect(api.history.post).toHaveLength(1)
    expect(tokenStore.get()).toBeNull()
  })
})
