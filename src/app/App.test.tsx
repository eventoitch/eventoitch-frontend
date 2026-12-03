import { screen } from '@testing-library/react'
import { tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import App from './App'

describe('App', () => {
  it('muestra el inicio con la sesion del usuario', () => {
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    renderPagina('/', <App />)
    expect(screen.getByRole('heading', { name: 'Inicio' })).toBeInTheDocument()
    expect(screen.getByText('ana@itch.edu.mx')).toBeInTheDocument()
    tokenStore.set(null)
  })
})
