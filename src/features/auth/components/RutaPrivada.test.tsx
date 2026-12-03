import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { RutaPrivada } from './RutaPrivada'

function Login() {
  const { state } = useLocation()
  return (
    <p>
      login desde {state?.desde}
      {state?.expirada && ' (vencida)'}
    </p>
  )
}

function renderEn(ruta: string) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/sin-permiso" element={<p>sin permiso</p>} />
        <Route element={<RutaPrivada />}>
          <Route path="/perfil" element={<p>perfil</p>} />
        </Route>
        <Route element={<RutaPrivada roles={['ADMINISTRADOR']} />}>
          <Route path="/admin" element={<p>admin</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('RutaPrivada', () => {
  afterEach(() => tokenStore.set(null))

  it('sin sesion manda al login recordando la ruta pedida', () => {
    renderEn('/perfil?tab=datos')
    expect(screen.getByText('login desde /perfil?tab=datos')).toBeInTheDocument()
  })

  it('avisa al login si la sesion vencio', () => {
    tokenStore.set('token')
    tokenStore.expirar()
    renderEn('/perfil')
    expect(screen.getByText('login desde /perfil (vencida)')).toBeInTheDocument()
  })

  it('con sesion muestra la ruta', () => {
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    renderEn('/perfil')
    expect(screen.getByText('perfil')).toBeInTheDocument()
  })

  it('con un rol no permitido manda a sin permiso', () => {
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    renderEn('/admin')
    expect(screen.getByText('sin permiso')).toBeInTheDocument()
  })

  it('con el rol permitido muestra la ruta', () => {
    tokenStore.set(jwtDePrueba({ ...CLAIMS_ESTUDIANTE, rol: 'ADMINISTRADOR' }))
    renderEn('/admin')
    expect(screen.getByText('admin')).toBeInTheDocument()
  })
})
