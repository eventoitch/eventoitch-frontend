import MockAdapter from 'axios-mock-adapter'
import axios from 'axios'
import { http, refrescarSesion } from './http'
import { tokenStore } from '../auth/tokenStore'

const sesion = { usuarioId: 7, accessToken: 'nuevo', tipoToken: 'Bearer', expiraEn: 900 }

describe('http', () => {
  const api = new MockAdapter(http)
  const base = new MockAdapter(axios)

  beforeEach(() => {
    api.reset()
    base.reset()
    tokenStore.set(null)
    localStorage.clear()
  })

  it('envia el access token en Authorization sin tocar localStorage', async () => {
    tokenStore.set('abc')
    api.onGet('/eventos').reply((config) => [200, config.headers?.Authorization])

    const { data } = await http.get('/eventos')

    expect(data).toBe('Bearer abc')
    expect(localStorage.length).toBe(0)
  })

  it('ante un 401 refresca una sola vez y reintenta con el token nuevo', async () => {
    tokenStore.set('viejo')
    api
      .onGet('/eventos')
      .reply((config) => (config.headers?.Authorization === 'Bearer nuevo' ? [200, 'ok'] : [401]))
    base.onPost('/api/v1/auth/refresh').reply(200, sesion)

    const [a, b] = await Promise.all([http.get('/eventos'), http.get('/eventos')])

    expect([a.data, b.data]).toEqual(['ok', 'ok'])
    expect(base.history.post).toHaveLength(1)
    expect(tokenStore.get()).toBe('nuevo')
  })

  it('si el refresh falla, limpia el token y propaga el 401', async () => {
    tokenStore.set('viejo')
    api.onGet('/eventos').reply(401)
    base.onPost('/api/v1/auth/refresh').reply(401)

    await expect(http.get('/eventos')).rejects.toMatchObject({ response: { status: 401 } })
    expect(tokenStore.get()).toBeNull()
  })

  it('refrescarSesion devuelve null sin cookie valida', async () => {
    base.onPost('/api/v1/auth/refresh').reply(401)
    await expect(refrescarSesion()).resolves.toBeNull()
  })
})
