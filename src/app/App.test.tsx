import { screen, within } from '@testing-library/react'
import { tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import App from './App'

describe('Inicio del panel', () => {
  afterEach(() => tokenStore.set(null))

  it('ofrece accesos solo a los modulos del rol, y marca los que aun no estan listos', () => {
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    renderPagina('/panel', <App />)

    expect(screen.getByRole('heading', { level: 1, name: 'Inicio' })).toBeInTheDocument()
    const accesos = screen.getByRole('region', { name: 'Tus módulos' })
    expect(within(accesos).getByRole('link', { name: /Mis inscripciones/ })).toHaveAttribute(
      'href',
      '/panel/mis-inscripciones',
    )
    expect(within(accesos).getByRole('link', { name: /Mi código QR/ })).not.toHaveTextContent(
      'Próximamente',
    )
    expect(within(accesos).getByRole('link', { name: /Notificaciones/ })).not.toHaveTextContent(
      'Próximamente',
    )
    expect(within(accesos).queryByRole('link', { name: /Agenda/ })).not.toBeInTheDocument()
    expect(within(accesos).queryByRole('link', { name: /^Inicio/ })).not.toBeInTheDocument()
  })
})
