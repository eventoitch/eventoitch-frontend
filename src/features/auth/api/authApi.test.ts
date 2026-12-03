import MockAdapter from 'axios-mock-adapter'
import { http, tokenStore } from '@/shared/api'
import { login, logout } from './authApi'

describe('authApi', () => {
  const api = new MockAdapter(http)

  beforeEach(() => {
    api.reset()
    tokenStore.set(null)
  })

  it('login guarda el access token solo en memoria', async () => {
    api.onPost('/auth/login').reply(200, {
      usuarioId: 7,
      accessToken: 'abc',
      tipoToken: 'Bearer',
      expiraEn: 900,
    })

    await login({ username: 'ana@itch.edu.mx', password: 'secreta' })

    expect(tokenStore.get()).toBe('abc')
    expect(localStorage.length).toBe(0)
  })

  it('logout borra el token aunque el servidor falle', async () => {
    tokenStore.set('abc')
    api.onPost('/auth/logout').reply(500)

    await expect(logout()).rejects.toBeDefined()
    expect(tokenStore.get()).toBeNull()
  })
})
