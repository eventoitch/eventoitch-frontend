import { screen } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import { http } from '../api/http'
import { AsistenciaPage } from '../features/asistencia/AsistenciaPage'
import { EventoDetallePage } from '../features/eventos/EventoDetallePage'
import { EventosPage } from '../features/eventos/EventosPage'
import { evento } from '../test/evento'
import { renderRutas } from '../test/render'
import type { Rol } from './roles'

const api = new MockAdapter(http)

beforeEach(() => {
  api.reset()
  api.onGet('/api/evento/buscar').reply(200, [evento()])
  api.onGet('/api/evento/1').reply(200, evento())
  api.onGet('/api/categorias').reply(200, [])
  api.onAny().reply(200, [])
})

const eventos = (rol: Rol) =>
  renderRutas([{ path: '/eventos', element: <EventosPage /> }], '/eventos', rol)
const detalle = (rol: Rol) =>
  renderRutas([{ path: '/eventos/:id', element: <EventoDetallePage /> }], '/eventos/1', rol)

describe('restricciones por rol en las pantallas', () => {
  it('el estudiante ve la lista sin crear eventos ni acciones de gestion', async () => {
    eventos('ESTUDIANTE')
    expect(await screen.findByRole('link', { name: 'Feria de ciencias' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Nuevo evento' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Acciones de/ })).not.toBeInTheDocument()
  })

  it('el organizador si puede crear y operar eventos', async () => {
    eventos('ORGANIZADOR')
    expect(await screen.findByRole('link', { name: 'Nuevo evento' })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: /Acciones de/ })).toBeInTheDocument()
  })

  it('el detalle del estudiante no ofrece editar, cupo ni agregar programaciones', async () => {
    detalle('ESTUDIANTE')
    expect(await screen.findByRole('heading', { name: 'Feria de ciencias' })).toBeInTheDocument()
    expect(screen.queryByRole('form', { name: 'Editar evento' })).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Cupo máximo')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Finalizar evento' })).not.toBeInTheDocument()
  })

  it('el detalle del organizador muestra el formulario de edicion', async () => {
    detalle('ORGANIZADOR')
    expect(await screen.findByRole('form', { name: 'Editar evento' })).toBeInTheDocument()
  })

  it('el docente registra asistencia: ve el formulario y los eventos de hoy', async () => {
    renderRutas([{ path: '/asistencia', element: <AsistenciaPage /> }], '/asistencia', 'DOCENTE')
    expect(screen.getByRole('button', { name: 'Registro manual o QR' })).toBeInTheDocument()
    expect(await screen.findByLabelText('Eventos de hoy')).toBeInTheDocument()
  })
})
