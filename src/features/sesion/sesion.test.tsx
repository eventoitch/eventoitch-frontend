import { act, screen } from '@testing-library/react'
import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { rutas } from '../../app/rutas'
import { http } from '../../api/http'
import { tokenStore } from '../../auth/tokenStore'
import { renderRutas } from '../../test/render'

const api = new MockAdapter(http)
const base = new MockAdapter(axios)
const sesion = { usuarioId: 7, accessToken: 'recuperado', tipoToken: 'Bearer', expiraEn: 900 }

// Omitidas en la base sin login: reactivar al agregar la sesion (otra rama).
describe.skip('sesion', () => {
  beforeEach(() => {
    api.reset()
    base.reset()
    api.onGet('/api/evento/buscar').reply(200, [])
    tokenStore.set(null)
  })

  it('sin sesion, una ruta protegida redirige a /login', async () => {
    base.onPost('/api/v1/auth/refresh').reply(401)
    const { router } = renderRutas(rutas, '/')

    expect(screen.getByRole('status')).toHaveTextContent('Recuperando la sesión')
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
  })

  it('al arrancar recupera la sesion con la cookie del refresh', async () => {
    base.onPost('/api/v1/auth/refresh').reply(200, sesion)
    renderRutas(rutas, '/')

    expect(await screen.findByRole('navigation', { name: 'Principal' })).toBeInTheDocument()
    expect(tokenStore.get()).toBe('recuperado')
  })

  it('si la sesion termina mientras se usa, vuelve a /login', async () => {
    base.onPost('/api/v1/auth/refresh').reply(200, sesion)
    renderRutas(rutas, '/')
    await screen.findByRole('navigation')

    act(() => tokenStore.set(null))

    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
  })

  it('logout llama al servidor con el token, lo borra y va a /login', async () => {
    base.onPost('/api/v1/auth/refresh').reply(200, sesion)
    api.onPost('/auth/logout').reply(204)
    const { usuario } = renderRutas(rutas, '/')

    await usuario.click(await screen.findByRole('button', { name: 'Cerrar sesión' }))

    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(api.history.post[0].headers?.Authorization).toBe('Bearer recuperado')
    expect(tokenStore.get()).toBeNull()
  })

  it('si el logout falla, muestra el error y conserva la sesion', async () => {
    base.onPost('/api/v1/auth/refresh').reply(200, sesion)
    api.onPost('/auth/logout').reply(503, { mensaje: 'El servicio no responde' })
    const { usuario } = renderRutas(rutas, '/')

    await usuario.click(await screen.findByRole('button', { name: 'Cerrar sesión' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('El servicio no responde')
    expect(tokenStore.get()).toBe('recuperado')
  })
})
