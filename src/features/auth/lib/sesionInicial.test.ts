import MockAdapter from 'axios-mock-adapter'
import axios from 'axios'
import { tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { cargarSesionInicial } from './sesionInicial'

describe('cargarSesionInicial', () => {
  it('recupera la sesion con un solo refresh aunque se llame varias veces', async () => {
    const api = new MockAdapter(axios)
    const token = jwtDePrueba(CLAIMS_ESTUDIANTE)
    api.onPost('/api/v1/auth/refresh').reply(200, { usuarioId: 7, accessToken: token })

    await Promise.all([cargarSesionInicial(), cargarSesionInicial()])
    await cargarSesionInicial()

    expect(api.history.post).toHaveLength(1)
    expect(tokenStore.get()).toBe(token)
    api.restore()
  })
})
