import { screen } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http } from '../../api/http'
import { tokenStore } from '../../auth/tokenStore'
import { renderRutas } from '../../test/render'
import { RegistroPage } from './RegistroPage'

const api = new MockAdapter(http)
const montar = () =>
  renderRutas(
    [
      { path: '/registro', element: <RegistroPage /> },
      { path: '/', element: <p>Inicio</p> },
    ],
    '/registro',
  )

async function llenar(usuario: UserEvent) {
  await usuario.type(screen.getByLabelText('Nombre'), 'Ana')
  await usuario.type(screen.getByLabelText('Apellidos'), 'López')
  await usuario.type(screen.getByLabelText('Número de control'), '22520999')
  await usuario.type(screen.getByLabelText('Correo'), 'ana@itch.edu.mx')
  await usuario.type(screen.getByLabelText('Contraseña'), 'Password123')
}

describe('RegistroPage', () => {
  beforeEach(() => {
    api.reset()
    tokenStore.set(null)
  })

  it('valida los campos antes de enviar', async () => {
    const { usuario } = montar()

    await usuario.type(screen.getByLabelText('Teléfono (opcional)'), '123')
    await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))

    expect(await screen.findByText('Debe tener 10 dígitos')).toBeInTheDocument()
    expect(screen.getByText('Correo no válido')).toBeInTheDocument()
    expect(screen.getByText('Mínimo 8 caracteres')).toBeInTheDocument()
    expect(api.history.post).toHaveLength(0)
  })

  it('envia el cuerpo sin el telefono vacio y abre la sesion', async () => {
    api
      .onPost('/auth/registro')
      .reply(201, { usuarioId: 8, accessToken: 'nuevo', tipoToken: 'Bearer', expiraEn: 900 })
    const { usuario } = montar()

    await llenar(usuario)
    await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))

    expect(await screen.findByText('Inicio')).toBeInTheDocument()
    expect(JSON.parse(api.history.post[0].data)).toEqual({
      nombre: 'Ana',
      apellidos: 'López',
      numeroControl: '22520999',
      email: 'ana@itch.edu.mx',
      tipoUsuario: 'ESTUDIANTE',
      password: 'Password123',
    })
    expect(tokenStore.get()).toBe('nuevo')
  })

  it('muestra el mensaje del servidor si falla', async () => {
    api.onPost('/auth/registro').reply(409, { mensaje: 'El usuario ya existe' })
    const { usuario } = montar()

    await llenar(usuario)
    await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('El usuario ya existe')
  })
})
