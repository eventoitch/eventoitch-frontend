import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http, tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import { LoginPage } from './LoginPage'

const api = new MockAdapter(http)
const token = jwtDePrueba(CLAIMS_ESTUDIANTE)

/** Campo por su etiqueta, sin importar el "*" de obligatorio. */
const campo = (etiqueta: string) => screen.getByLabelText(new RegExp(`^${etiqueta}\\*?$`))

async function iniciarSesion(correo: string, contrasena: string) {
  const usuario = userEvent.setup()
  await usuario.type(campo('Correo'), correo)
  await usuario.type(campo('Contraseña'), contrasena)
  await usuario.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
}

describe('LoginPage', () => {
  beforeEach(() => {
    api.reset()
    tokenStore.set(null)
  })

  it('inicia sesion y regresa a la pagina que se pidio', async () => {
    api.onPost('/auth/login').reply(200, { usuarioId: 7, accessToken: token })
    renderPagina('/login', <LoginPage />, { state: { desde: '/mis-eventos' } })

    await iniciarSesion('ana@itch.edu.mx', 'contrasena-segura')

    expect(await screen.findByText('ruta /mis-eventos')).toBeInTheDocument()
    expect(JSON.parse(api.history.post[0].data)).toEqual({
      username: 'ana@itch.edu.mx',
      password: 'contrasena-segura',
    })
  })

  it('muestra el mensaje del servidor si las credenciales no coinciden', async () => {
    api.onPost('/auth/login').reply(401, {
      status: 401,
      mensaje: 'Usuario o contraseña incorrectos',
      detalles: [],
    })
    renderPagina('/login', <LoginPage />)

    await iniciarSesion('ana@itch.edu.mx', 'equivocada')

    expect(await screen.findByRole('alert')).toHaveTextContent('Usuario o contraseña incorrectos')
    expect(tokenStore.get()).toBeNull()
  })

  it('marca con * los campos obligatorios y sugiere un correo de ejemplo', () => {
    renderPagina('/login', <LoginPage />)

    expect(campo('Correo')).toBeRequired()
    expect(campo('Contraseña')).toBeRequired()
    expect(screen.getByPlaceholderText('ana@itch.edu.mx')).toBeInTheDocument()
  })

  it('valida el correo antes de llamar al servidor', async () => {
    renderPagina('/login', <LoginPage />)

    await iniciarSesion('ana', 'x')

    expect(await screen.findByText('Escribe un correo válido.')).toBeInTheDocument()
    expect(api.history.post).toHaveLength(0)
  })

  it('avisa cuando la sesion anterior vencio', () => {
    renderPagina('/login', <LoginPage />, { state: { expirada: true } })
    expect(screen.getByText('Tu sesión terminó. Inicia sesión de nuevo.')).toBeInTheDocument()
  })

  it('con una sesion abierta manda al panel', () => {
    tokenStore.set(token)
    renderPagina('/login', <LoginPage />)
    expect(screen.getByText('ruta /panel')).toBeInTheDocument()
  })

  it('pasa al registro con la transicion hacia adelante', async () => {
    renderPagina('/login', <LoginPage />)

    await userEvent.setup().click(screen.getByRole('link', { name: 'Regístrate' }))

    expect(screen.getByText('ruta /registro')).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('data-transicion-panel', 'adelante')
  })
})
