import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http, tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import { UsuariosAdminPage } from './UsuariosAdminPage'

const api = new MockAdapter(http)
const ADMIN_ID = 1

const persona = (id: number, nombre: string, tipoUsuario: string, extra: object = {}) => ({
  id,
  nombre,
  apellidos: 'López',
  numeroControl: `2152000${id}`,
  email: `${nombre.toLowerCase()}@itch.edu.mx`,
  telefono: null,
  fotografia: null,
  tipoUsuario,
  estado: 1,
  ...extra,
})

const pagina = (content: object[], totalElements = content.length, number = 0) => ({
  content,
  page: { size: 10, number, totalElements, totalPages: Math.max(1, Math.ceil(totalElements / 10)) },
})

/** Campo del formulario por su etiqueta, sin importar el "*" de obligatorio. */
const campo = (etiqueta: string) =>
  within(screen.getByRole('dialog')).getByLabelText(new RegExp(`^${etiqueta}\\*?$`))

async function abrir(
  usuarios: object[] = [persona(1, 'Lucía', 'ADMINISTRADOR'), persona(7, 'Ana', 'ESTUDIANTE')],
) {
  api.onGet('/usuarios').reply(200, pagina(usuarios))
  renderPagina('/panel/usuarios', <UsuariosAdminPage />)
  await screen.findByRole('row', { name: /Ana López/ })
  return userEvent.setup()
}

const fila = (nombre: string) => screen.getByRole('row', { name: new RegExp(nombre) })

async function accion(usuario: ReturnType<typeof userEvent.setup>, nombre: string, opcion: string) {
  await usuario.click(within(fila(nombre)).getByRole('button', { name: `Acciones de ${nombre}` }))
  await usuario.click(await screen.findByRole('menuitem', { name: opcion }))
}

async function llenarAlta(usuario: ReturnType<typeof userEvent.setup>) {
  await usuario.click(screen.getByRole('button', { name: 'Nuevo usuario' }))
  await usuario.type(campo('Nombre'), 'Carlos')
  await usuario.type(campo('Apellidos'), 'López')
  await usuario.type(campo('Número de control o RFC'), 'RFC123')
  await usuario.type(campo('Correo'), 'carlos@itch.edu.mx')
  await usuario.selectOptions(campo('Rol'), 'ORGANIZADOR')
  await usuario.type(campo('Contraseña inicial'), 'contrasena-inicial')
  await usuario.type(campo('Confirmar contraseña'), 'contrasena-inicial')
  await usuario.click(screen.getByRole('button', { name: 'Crear usuario' }))
}

describe('UsuariosAdminPage', () => {
  beforeEach(() => {
    api.reset()
    tokenStore.set(jwtDePrueba({ ...CLAIMS_ESTUDIANTE, usuarioId: ADMIN_ID, rol: 'ADMINISTRADOR' }))
  })
  afterEach(() => tokenStore.set(null))

  it('descarga la fotografia de quien tiene una', async () => {
    api.onGet('/usuarios/7/fotografia').reply(200, new Blob(['foto'], { type: 'image/jpeg' }))
    await abrir([
      persona(1, 'Lucía', 'ADMINISTRADOR'),
      persona(7, 'Ana', 'ESTUDIANTE', { fotografia: 'ana.jpg' }),
    ])

    await vi.waitFor(() =>
      expect(api.history.get.map((peticion) => peticion.url)).toEqual([
        '/usuarios',
        '/usuarios/7/fotografia',
      ]),
    )
  })

  it('lista los usuarios con su rol y el total', async () => {
    await abrir()

    expect(within(fila('Ana López')).getByText('Estudiante')).toBeInTheDocument()
    expect(within(fila('Ana López')).getByText('ana@itch.edu.mx')).toBeInTheDocument()
    expect(screen.getByText('2 usuarios')).toBeInTheDocument()
    expect(api.history.get[0].params).toMatchObject({
      estado: 1,
      page: 0,
      size: 10,
      sort: 'apellidos,asc',
    })
  })

  it('busca por nombre, correo o numero de control y filtra por rol', async () => {
    const usuario = await abrir()
    const buscador = screen.getByRole('searchbox', { name: 'Buscar usuarios' })

    await usuario.type(buscador, 'ana@itch')
    await vi.waitFor(() =>
      expect(api.history.get.at(-1)?.params).toMatchObject({ email: 'ana@itch' }),
    )

    await usuario.clear(buscador)
    await usuario.type(buscador, '2152')
    await vi.waitFor(() =>
      expect(api.history.get.at(-1)?.params).toMatchObject({ numeroControl: '2152' }),
    )

    await usuario.clear(buscador)
    await usuario.type(buscador, 'Ana')
    await vi.waitFor(() => expect(api.history.get.at(-1)?.params).toMatchObject({ nombre: 'Ana' }))

    await usuario.selectOptions(
      screen.getByRole('combobox', { name: 'Filtrar por rol' }),
      'DOCENTE',
    )
    await vi.waitFor(() =>
      expect(api.history.get.at(-1)?.params).toMatchObject({ tipoUsuario: 'DOCENTE' }),
    )
  })

  it('pagina con anterior y siguiente', async () => {
    api
      .onGet('/usuarios')
      .reply((config) => [200, pagina([persona(7, 'Ana', 'ESTUDIANTE')], 23, config.params.page)])
    renderPagina('/panel/usuarios', <UsuariosAdminPage />)
    const usuario = userEvent.setup()

    expect(await screen.findByText('Página 1 de 3')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Página siguiente' }))
    expect(await screen.findByText('Página 2 de 3')).toBeInTheDocument()
    expect(api.history.get.at(-1)?.params).toMatchObject({ page: 1 })
  })

  it('da de alta un usuario y le asigna su contrasena inicial', async () => {
    const usuario = await abrir()
    api.onPost('/usuarios').reply(201, persona(9, 'Carlos', 'ORGANIZADOR'))
    api.onPut('/auth/credenciales').reply(204)

    await llenarAlta(usuario)

    expect(await screen.findByText('Carlos López ya puede iniciar sesión')).toBeInTheDocument()
    expect(JSON.parse(api.history.post[0].data)).toMatchObject({
      nombre: 'Carlos',
      email: 'carlos@itch.edu.mx',
      tipoUsuario: 'ORGANIZADOR',
      telefono: null,
    })
    expect(JSON.parse(api.history.put[0].data)).toEqual({
      usuarioId: 9,
      password: 'contrasena-inicial',
    })
  })

  it('si la contrasena falla, avisa que el usuario quedo sin acceso', async () => {
    const usuario = await abrir()
    api.onPost('/usuarios').reply(201, persona(9, 'Carlos', 'ORGANIZADOR'))
    api.onPut('/auth/credenciales').reply(503, {
      status: 503,
      mensaje: 'ms-usuarios no responde',
      detalles: [],
    })

    await llenarAlta(usuario)

    expect(await screen.findByText('Carlos López se creó, pero sin contraseña')).toBeInTheDocument()
  })

  it('edita los datos y el rol', async () => {
    const usuario = await abrir()
    api.onPut('/usuarios/7').reply(200, persona(7, 'Ana', 'DOCENTE'))

    await accion(usuario, 'Ana López', 'Editar')
    await usuario.selectOptions(campo('Rol'), 'DOCENTE')
    await usuario.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Se guardaron los cambios de Ana López')).toBeInTheDocument()
    expect(JSON.parse(api.history.put[0].data)).toMatchObject({
      tipoUsuario: 'DOCENTE',
      telefono: null,
    })
  })

  it('da de baja despues de confirmar y no ofrece darse de baja a si mismo', async () => {
    const usuario = await abrir()
    api.onDelete('/usuarios/7').reply(204)

    await usuario.click(
      within(fila('Lucía López')).getByRole('button', { name: 'Acciones de Lucía López' }),
    )
    expect(await screen.findByRole('menuitem', { name: 'Editar' })).toBeInTheDocument()
    expect(screen.queryByRole('menuitem', { name: 'Dar de baja' })).not.toBeInTheDocument()
    await usuario.keyboard('{Escape}')

    await accion(usuario, 'Ana López', 'Dar de baja')
    await usuario.click(await screen.findByRole('button', { name: 'Sí, dar de baja' }))

    expect(await screen.findByText('Se dio de baja a Ana López')).toBeInTheDocument()
    expect(api.history.delete).toHaveLength(1)
  })

  it('reactiva usuarios dados de baja', async () => {
    api
      .onGet('/usuarios')
      .reply((config) =>
        config.params.estado === 0
          ? [200, pagina([persona(8, 'Beto', 'DOCENTE', { estado: 0 })])]
          : [200, pagina([persona(7, 'Ana', 'ESTUDIANTE')])],
      )
    api.onPost('/usuarios/8/reactivacion').reply(200, persona(8, 'Beto', 'DOCENTE'))
    renderPagina('/panel/usuarios', <UsuariosAdminPage />)
    const usuario = userEvent.setup()
    await screen.findByRole('row', { name: /Ana López/ })

    await usuario.click(screen.getByRole('radio', { name: 'Dados de baja' }))
    await screen.findByRole('row', { name: /Beto López/ })
    await accion(usuario, 'Beto López', 'Reactivar')

    expect(await screen.findByText('Se reactivó la cuenta de Beto López')).toBeInTheDocument()
  })

  it('asigna una contrasena nueva', async () => {
    const usuario = await abrir()
    api.onPut('/auth/credenciales').reply(204)

    await accion(usuario, 'Ana López', 'Asignar contraseña')
    await usuario.type(campo('Contraseña nueva'), 'contrasena-nueva')
    await usuario.type(campo('Confirmar contraseña'), 'contrasena-nueva')
    await usuario.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Asignar' }))

    expect(await screen.findByText('Ana López tiene contraseña nueva')).toBeInTheDocument()
    expect(JSON.parse(api.history.put[0].data)).toEqual({
      usuarioId: 7,
      password: 'contrasena-nueva',
    })
  })

  it('muestra el error del servidor', async () => {
    api
      .onGet('/usuarios')
      .reply(503, { status: 503, mensaje: 'ms-usuarios no responde', detalles: [] })
    renderPagina('/panel/usuarios', <UsuariosAdminPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('ms-usuarios no responde')
  })
})
