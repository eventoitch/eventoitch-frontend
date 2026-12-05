import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http, tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import { CambiarPasswordDialog } from './cambiar-password-dialog'

const api = new MockAdapter(http)

/** Campo por su etiqueta, sin importar el "*" de obligatorio. */
const campo = (etiqueta: string) => screen.getByLabelText(new RegExp(`^${etiqueta}\\*?$`))

async function abrir() {
  const alCambiar = vi.fn()
  renderPagina('/', <CambiarPasswordDialog open onOpenChange={alCambiar} />)
  await screen.findByRole('dialog', { name: 'Cambiar contraseña' })
  return { alCambiar, usuario: userEvent.setup() }
}

async function llenar(
  usuario: ReturnType<typeof userEvent.setup>,
  actual: string,
  nueva: string,
  confirmar = nueva,
) {
  await usuario.type(campo('Contraseña actual'), actual)
  await usuario.type(campo('Contraseña nueva'), nueva)
  await usuario.type(campo('Confirmar contraseña nueva'), confirmar)
  await usuario.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))
}

describe('CambiarPasswordDialog', () => {
  beforeEach(() => {
    api.reset()
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
  })
  afterEach(() => tokenStore.set(null))

  it('cambia la contrasena, guarda la sesion nueva y lo confirma', async () => {
    const nuevoToken = jwtDePrueba({ ...CLAIMS_ESTUDIANTE, jti: 'sesion-nueva' })
    api.onPut('/auth/password').reply(200, { usuarioId: 7, accessToken: nuevoToken })
    const { alCambiar, usuario } = await abrir()

    await llenar(usuario, 'contrasena-segura', 'otra-contrasena')

    await vi.waitFor(() => expect(alCambiar).toHaveBeenCalledWith(false))
    expect(JSON.parse(api.history.put[0].data)).toEqual({
      passwordActual: 'contrasena-segura',
      passwordNueva: 'otra-contrasena',
    })
    expect(tokenStore.get()).toBe(nuevoToken)
    expect(await screen.findByText('Tu contraseña se cambió')).toBeInTheDocument()
  })

  it('valida antes de enviar', async () => {
    const { usuario } = await abrir()

    await llenar(usuario, 'contrasena-segura', 'corta', 'otra')

    expect(await screen.findByText('Usa al menos 8 caracteres.')).toBeInTheDocument()
    expect(screen.getByText('Las contraseñas no coinciden.')).toBeInTheDocument()
    expect(api.history.put).toHaveLength(0)
  })

  it('la nueva debe ser distinta de la actual', async () => {
    const { usuario } = await abrir()

    await llenar(usuario, 'contrasena-segura', 'contrasena-segura')

    expect(await screen.findByText('Usa una contraseña distinta de la actual.')).toBeInTheDocument()
    expect(api.history.put).toHaveLength(0)
  })

  it('muestra el error del servidor y no cierra', async () => {
    api.onPut('/auth/password').reply(400, {
      status: 400,
      mensaje: 'La contraseña actual no es correcta',
      detalles: [],
    })
    const { alCambiar, usuario } = await abrir()

    await llenar(usuario, 'equivocada', 'otra-contrasena')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'La contraseña actual no es correcta',
    )
    expect(alCambiar).not.toHaveBeenCalledWith(false)
  })
})
