import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import { SinPermisoPage } from './SinPermisoPage'

describe('SinPermisoPage', () => {
  afterEach(() => tokenStore.set(null))

  it('explica el motivo con el tipo de cuenta y lleva al inicio', async () => {
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    renderPagina('/sin-permiso', <SinPermisoPage />)

    expect(screen.getByText(/Tu cuenta de estudiante no puede ver esta página/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Ir al inicio' }))
    expect(screen.getByText('ruta /panel')).toBeInTheDocument()
  })
})
