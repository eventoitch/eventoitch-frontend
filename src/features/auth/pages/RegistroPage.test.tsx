import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http, tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import { RegistroPage } from './RegistroPage'

const api = new MockAdapter(http)

/** Campo por su etiqueta, sin importar el "*" de obligatorio. */
const campo = (etiqueta: string) => screen.getByLabelText(new RegExp(`^${etiqueta}\\*?$`))

async function llenarFormulario() {
  const usuario = userEvent.setup()
  await usuario.type(campo('Nombre'), 'Ana')
  await usuario.type(campo('Apellidos'), 'López Ruiz')
  await usuario.type(campo('Número de control'), '21520001')
  await usuario.type(campo('Correo'), 'ana@itch.edu.mx')
  await usuario.type(campo('Contraseña'), 'contrasena-segura')
  await usuario.type(campo('Confirmar contraseña'), 'contrasena-segura')
  return usuario
}

describe('RegistroPage', () => {
  beforeEach(() => {
    api.reset()
    tokenStore.set(null)
  })

  it('solo permite cuentas de estudiante: no ofrece elegir el tipo', () => {
    renderPagina('/registro', <RegistroPage />)
    expect(screen.queryByRole('radio')).not.toBeInTheDocument()
    expect(screen.queryByText('Tipo de cuenta')).not.toBeInTheDocument()
  })

  it('marca con * los campos obligatorios y deja el telefono opcional', () => {
    renderPagina('/registro', <RegistroPage />)

    expect(screen.getByText('Los campos con * son obligatorios.')).toBeInTheDocument()
    for (const etiqueta of [
      'Nombre',
      'Apellidos',
      'Número de control',
      'Correo',
      'Contraseña',
      'Confirmar contraseña',
    ]) {
      expect(campo(etiqueta)).toBeRequired()
    }
    expect(campo('Teléfono \\(opcional\\)')).not.toBeRequired()
  })

  it('sugiere un ejemplo en los campos de datos personales', () => {
    renderPagina('/registro', <RegistroPage />)

    for (const ejemplo of ['Ana', 'López Ramírez', '21520001', 'ana@itch.edu.mx', '7471234567']) {
      expect(screen.getByPlaceholderText(ejemplo)).toBeInTheDocument()
    }
  })

  it('crea la cuenta como estudiante y entra a la app', async () => {
    api
      .onPost('/auth/registro')
      .reply(201, { usuarioId: 7, accessToken: jwtDePrueba(CLAIMS_ESTUDIANTE) })
    renderPagina('/registro', <RegistroPage />)

    const usuario = await llenarFormulario()
    await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))

    expect(await screen.findByText('ruta /panel')).toBeInTheDocument()
    expect(JSON.parse(api.history.post[0].data)).toEqual({
      nombre: 'Ana',
      apellidos: 'López Ruiz',
      numeroControl: '21520001',
      email: 'ana@itch.edu.mx',
      tipoUsuario: 'ESTUDIANTE',
      password: 'contrasena-segura',
    })
  })

  it('muestra los errores del servidor junto a su campo', async () => {
    api.onPost('/auth/registro').reply(400, {
      status: 400,
      mensaje: 'La petición tiene datos inválidos',
      detalles: [{ campo: 'numeroControl', mensaje: 'Ese número de control ya está registrado.' }],
    })
    renderPagina('/registro', <RegistroPage />)

    const usuario = await llenarFormulario()
    await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))

    expect(await screen.findByText('Ese número de control ya está registrado.')).toBeInTheDocument()
  })

  it('explica cuando la cuenta fue dada de baja', async () => {
    const mensaje =
      'La cuenta con ese email o número de control fue dada de baja; solo un administrador puede darla de alta'
    api.onPost('/auth/registro').reply(409, { status: 409, mensaje, detalles: [] })
    renderPagina('/registro', <RegistroPage />)

    const usuario = await llenarFormulario()
    await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(mensaje)
  })

  it('pide que la confirmacion coincida con la contrasena', async () => {
    renderPagina('/registro', <RegistroPage />)
    const usuario = await llenarFormulario()
    await usuario.type(campo('Confirmar contraseña'), '-otra')
    await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))

    expect(await screen.findByText('Las contraseñas no coinciden.')).toBeInTheDocument()
    expect(api.history.post).toHaveLength(0)
  })

  it('pide una contrasena de al menos 8 caracteres', async () => {
    renderPagina('/registro', <RegistroPage />)
    const usuario = userEvent.setup()
    await usuario.type(campo('Contraseña'), 'corta')
    await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))

    expect(await screen.findByText('Usa al menos 8 caracteres.')).toBeInTheDocument()
    expect(api.history.post).toHaveLength(0)
  })

  it('regresa al login con la transicion hacia atras', async () => {
    renderPagina('/registro', <RegistroPage />)

    await userEvent.setup().click(screen.getByRole('link', { name: 'Inicia sesión' }))

    expect(screen.getByText('ruta /login')).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('data-transicion-panel', 'atras')
  })
})
