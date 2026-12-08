import { screen } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import { http, tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import { NotificacionesPage } from './NotificacionesPage'

const api = new MockAdapter(http)

describe('NotificacionesPage', () => {
  beforeEach(() => tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE)))
  afterEach(() => api.reset())

  it('muestra el aviso sin leer', async () => {
    api
      .onGet(/notificaciones\/usuario/)
      .reply(200, [{ id: 1, titulo: 'Evento cancelado', mensaje: 'Se cancela', leido: false }])
    renderPagina('/panel/notificaciones', <NotificacionesPage />)

    expect(
      await screen.findByRole('button', { name: 'Marcar como leído: Evento cancelado' }),
    ).toBeInTheDocument()
  })

  it('sin avisos acepta la respuesta con mensaje', async () => {
    api.onGet(/notificaciones\/usuario/).reply(200, { mensaje: 'No hay notificaciones' })
    renderPagina('/panel/notificaciones', <NotificacionesPage />)

    expect(await screen.findByText('No tienes avisos')).toBeInTheDocument()
  })
})
