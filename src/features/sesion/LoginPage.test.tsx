import { screen } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import { http } from '../../api/http'
import { tokenStore } from '../../auth/tokenStore'
import { renderRutas } from '../../test/render'
import { LoginPage } from './LoginPage'

const api = new MockAdapter(http)
const montar = () =>
  renderRutas(
    [
      { path: '/login', element: <LoginPage /> },
      { path: '/', element: <p>Inicio</p> },
    ],
    '/login',
  )

describe('LoginPage', () => {
  beforeEach(() => {
    api.reset()
    tokenStore.set(null)
  })

  it('valida el formulario sin enviar peticiones', async () => {
    const { usuario } = montar()

    await usuario.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByText('Escribe tu correo')).toBeInTheDocument()
    expect(screen.getByText('Escribe tu contraseña')).toBeInTheDocument()
    expect(api.history.post).toHaveLength(0)
  })

  it('envia las credenciales, guarda el token solo en memoria y entra', async () => {
    api
      .onPost('/auth/login')
      .reply(200, { usuarioId: 7, accessToken: 'abc', tipoToken: 'Bearer', expiraEn: 900 })
    const { usuario } = montar()

    await usuario.type(screen.getByLabelText('Correo'), 'ana@itch.edu.mx')
    await usuario.type(screen.getByLabelText('Contraseña'), 'Password123')
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByText('Inicio')).toBeInTheDocument()
    expect(api.history.post[0].baseURL).toBe('/api/v1')
    expect(JSON.parse(api.history.post[0].data)).toEqual({
      username: 'ana@itch.edu.mx',
      password: 'Password123',
    })
    expect(tokenStore.get()).toBe('abc')
    expect(localStorage.length + sessionStorage.length).toBe(0)
  })

  it('muestra el estado de carga y despues el mensaje del error', async () => {
    let responder: (r: [number, unknown]) => void = () => {}
    api.onPost('/auth/login').reply(() => new Promise((resolve) => (responder = resolve)))
    const { usuario } = montar()

    await usuario.type(screen.getByLabelText('Correo'), 'ana@itch.edu.mx')
    await usuario.type(screen.getByLabelText('Contraseña'), 'mala')
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('button', { name: 'Entrando…' })).toBeDisabled()
    responder([401, { mensaje: 'Usuario o contraseña incorrectos' }])
    expect(await screen.findByRole('alert')).toHaveTextContent('Usuario o contraseña incorrectos')
    expect(tokenStore.get()).toBeNull()
  })
})
