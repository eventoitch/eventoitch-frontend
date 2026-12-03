import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http, tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import { MenuSesion } from './MenuSesion'

describe('MenuSesion', () => {
  it('muestra el correo y cierra la sesion', async () => {
    const api = new MockAdapter(http)
    api.onPost('/auth/logout').reply(204)
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    renderPagina('/', <MenuSesion />)

    expect(screen.getByText('ana@itch.edu.mx')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    expect(api.history.post).toHaveLength(1)
    expect(tokenStore.get()).toBeNull()
    expect(tokenStore.expirada()).toBe(false)
  })
})
