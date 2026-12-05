import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http } from '@/shared/api'
import { renderPagina } from '@/test/render'
import { PerfilDialog } from './perfil-dialog'

const api = new MockAdapter(http)

const ANA = {
  id: 7,
  nombre: 'Ana',
  apellidos: 'López Ramírez',
  numeroControl: '21520001',
  email: 'ana@itch.edu.mx',
  telefono: '7471234567',
  fotografia: null,
  tipoUsuario: 'ESTUDIANTE',
}

/** Campo por su etiqueta, sin importar el "*" de obligatorio. */
const campo = (etiqueta: string) => screen.getByLabelText(new RegExp(`^${etiqueta}\\*?$`))

async function abrirPerfil() {
  api.onGet('/usuarios/me').reply(200, ANA)
  const alCambiar = vi.fn()
  renderPagina('/', <PerfilDialog open onOpenChange={alCambiar} />)
  const dialogo = await screen.findByRole('dialog', { name: 'Ana López Ramírez' })
  return { dialogo, alCambiar }
}

describe('PerfilDialog', () => {
  beforeEach(() => api.reset())

  it('muestra la cuenta; correo, numero de control y rol no se editan', async () => {
    const { dialogo } = await abrirPerfil()

    expect(within(dialogo).getByText('Estudiante')).toBeInTheDocument()
    expect(within(dialogo).getByText('ana@itch.edu.mx')).toBeInTheDocument()
    expect(within(dialogo).getByText('21520001')).toBeInTheDocument()
    expect(campo('Nombre')).toHaveValue('Ana')
    expect(campo('Apellidos')).toHaveValue('López Ramírez')
    expect(campo('Teléfono \\(opcional\\)')).toHaveValue('7471234567')
  })

  it('guarda nombre, apellidos y telefono y se cierra', async () => {
    const { alCambiar } = await abrirPerfil()
    api.onPatch('/usuarios/me').reply(200, { ...ANA, telefono: '7479876543' })
    const usuario = userEvent.setup()

    await usuario.clear(campo('Teléfono \\(opcional\\)'))
    await usuario.type(campo('Teléfono \\(opcional\\)'), '7479876543')
    await usuario.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    await vi.waitFor(() => expect(alCambiar).toHaveBeenCalledWith(false))
    expect(JSON.parse(api.history.patch[0].data)).toEqual({
      nombre: 'Ana',
      apellidos: 'López Ramírez',
      telefono: '7479876543',
    })
  })

  it('quitar el telefono lo envia vacio para que el servidor lo borre', async () => {
    await abrirPerfil()
    api.onPatch('/usuarios/me').reply(200, { ...ANA, telefono: null })
    const usuario = userEvent.setup()

    await usuario.clear(campo('Teléfono \\(opcional\\)'))
    await usuario.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    await vi.waitFor(() => expect(api.history.patch).toHaveLength(1))
    expect(JSON.parse(api.history.patch[0].data)).toMatchObject({ telefono: '' })
  })

  it('abre el cambio de contrasena', async () => {
    await abrirPerfil()

    await userEvent.setup().click(screen.getByRole('button', { name: 'Cambiar contraseña' }))

    expect(await screen.findByRole('dialog', { name: 'Cambiar contraseña' })).toBeInTheDocument()
  })

  it('cancelar cierra sin guardar', async () => {
    const { alCambiar } = await abrirPerfil()
    const usuario = userEvent.setup()

    await usuario.type(campo('Nombre'), 'x')
    await usuario.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(alCambiar).toHaveBeenCalledWith(false)
    expect(api.history.patch).toHaveLength(0)
  })

  it('valida antes de enviar', async () => {
    await abrirPerfil()
    const usuario = userEvent.setup()

    await usuario.clear(campo('Nombre'))
    await usuario.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Este campo es obligatorio.')).toBeInTheDocument()
    expect(api.history.patch).toHaveLength(0)
  })

  it('muestra el error del servidor junto a su campo', async () => {
    await abrirPerfil()
    api.onPatch('/usuarios/me').reply(400, {
      status: 400,
      mensaje: 'Datos inválidos',
      detalles: [{ campo: 'apellidos', mensaje: 'Usa máximo 150 caracteres.' }],
    })

    await userEvent.setup().click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Usa máximo 150 caracteres.')).toBeInTheDocument()
  })

  it('sube una fotografia PNG o JPEG', async () => {
    await abrirPerfil()
    api.onPut('/usuarios/7/fotografia').reply(200, { ...ANA, fotografia: 'nueva.png' })
    api.onGet('/usuarios/7/fotografia').reply(200, new Blob(['png'], { type: 'image/png' }))
    const foto = new File(['png'], 'foto.png', { type: 'image/png' })

    await userEvent.setup().upload(screen.getByLabelText('Cambiar fotografía'), foto)

    expect(await screen.findByText('Tu fotografía se actualizó.')).toBeInTheDocument()
    expect((api.history.put[0].data as FormData).get('archivo')).toBe(foto)
  })

  it('rechaza una fotografia de mas de 2 MB sin enviarla', async () => {
    await abrirPerfil()
    const grande = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'foto.jpg', {
      type: 'image/jpeg',
    })

    await userEvent.setup().upload(screen.getByLabelText('Cambiar fotografía'), grande)

    expect(await screen.findByText('La fotografía debe pesar máximo 2 MB.')).toBeInTheDocument()
    expect(api.history.put).toHaveLength(0)
  })

  it('avisa si no se pudo cargar el perfil', async () => {
    api.onGet('/usuarios/me').reply(500, { status: 500, mensaje: 'Error interno', detalles: [] })
    renderPagina('/', <PerfilDialog open onOpenChange={() => {}} />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Error interno')
  })
})
