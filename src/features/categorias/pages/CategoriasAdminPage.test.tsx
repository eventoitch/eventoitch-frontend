import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { http, tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { renderPagina } from '@/test/render'
import { CategoriasAdminPage } from './CategoriasAdminPage'

const api = new MockAdapter(http)

const categoria = (id: number, nombre: string, estatus = 1) => ({
  id,
  nombre,
  descripcion: `Eventos de tipo ${nombre.toLowerCase()}`,
  colorIdentificador: '#43A047',
  estatus,
})

const campo = (etiqueta: string) =>
  within(screen.getByRole('dialog')).getByLabelText(new RegExp(`^${etiqueta}\\*?$`))

const fila = (nombre: string) => screen.getByRole('row', { name: new RegExp(nombre) })

async function abrir() {
  api.onGet('/categorias').reply(200, [categoria(1, 'Académico'), categoria(2, 'Deportivo')])
  renderPagina('/panel/categorias', <CategoriasAdminPage />)
  await screen.findByRole('row', { name: /Deportivo/ })
  return userEvent.setup()
}

async function accion(usuario: ReturnType<typeof userEvent.setup>, nombre: string, opcion: string) {
  await usuario.click(within(fila(nombre)).getByRole('button', { name: `Acciones de ${nombre}` }))
  await usuario.click(await screen.findByRole('menuitem', { name: opcion }))
}

describe('CategoriasAdminPage', () => {
  beforeEach(() => {
    api.reset()
    tokenStore.set(jwtDePrueba({ ...CLAIMS_ESTUDIANTE, usuarioId: 1, rol: 'ADMINISTRADOR' }))
  })
  afterEach(() => tokenStore.set(null))

  it('lista las activas y busca sin distinguir acentos', async () => {
    const usuario = await abrir()

    expect(screen.getByText('2 categorías')).toBeInTheDocument()
    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar categorías' }), 'academ')

    expect(screen.getByRole('row', { name: /Académico/ })).toBeInTheDocument()
    expect(screen.queryByRole('row', { name: /Deportivo/ })).not.toBeInTheDocument()
  })

  it('crea una categoria y valida el color', async () => {
    const usuario = await abrir()
    api.onPost('/categorias').reply(201, categoria(3, 'Cultural'))

    await usuario.click(screen.getByRole('button', { name: 'Nueva categoría' }))
    await usuario.type(campo('Nombre'), 'Cultural')
    await usuario.clear(campo('Color'))
    await usuario.type(campo('Color'), 'verde')
    await usuario.click(screen.getByRole('button', { name: 'Crear categoría' }))
    expect(await screen.findByText(/formato hexadecimal/)).toBeInTheDocument()
    expect(api.history.post).toHaveLength(0)

    await usuario.clear(campo('Color'))
    await usuario.type(campo('Color'), '#FB8C00')
    await usuario.click(screen.getByRole('button', { name: 'Crear categoría' }))

    expect(await screen.findByText('Se guardó la categoría Cultural')).toBeInTheDocument()
    expect(JSON.parse(api.history.post[0].data)).toEqual({
      nombre: 'Cultural',
      descripcion: null,
      colorIdentificador: '#FB8C00',
    })
  })

  it('muestra el 409 del servicio si el nombre ya existe', async () => {
    const usuario = await abrir()
    api.onPost('/categorias').reply(409, {
      status: 409,
      mensaje: 'Ya existe una categoría con el nombre: Deportivo',
    })

    await usuario.click(screen.getByRole('button', { name: 'Nueva categoría' }))
    await usuario.type(campo('Nombre'), 'Deportivo')
    await usuario.click(screen.getByRole('button', { name: 'Crear categoría' }))

    expect(
      await within(screen.getByRole('dialog')).findByText(
        'Ya existe una categoría con el nombre: Deportivo',
      ),
    ).toBeInTheDocument()
  })

  it('edita una categoria con PUT', async () => {
    const usuario = await abrir()
    api.onPut('/categorias/2').reply(200, { ...categoria(2, 'Deportes') })

    await accion(usuario, 'Deportivo', 'Editar')
    await usuario.clear(campo('Nombre'))
    await usuario.type(campo('Nombre'), 'Deportes')
    await usuario.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Se guardaron los cambios de Deportes')).toBeInTheDocument()
    expect(JSON.parse(api.history.put[0].data)).toMatchObject({ nombre: 'Deportes' })
  })

  it('elimina con confirmacion y reactiva desde eliminadas', async () => {
    const usuario = await abrir()
    api.onDelete('/categorias/2').reply(200, 'Categoría eliminada correctamente con el ID: 2')

    await accion(usuario, 'Deportivo', 'Eliminar')
    await usuario.click(await screen.findByRole('button', { name: 'Sí, eliminar' }))
    expect(await screen.findByText('Se eliminó la categoría Deportivo')).toBeInTheDocument()

    api.onGet('/categorias/eliminadas').reply(200, [categoria(2, 'Deportivo', 0)])
    api.onPost('/categorias').reply(200, categoria(2, 'Deportivo'))
    await usuario.click(screen.getByRole('radio', { name: 'Eliminadas' }))
    await screen.findByRole('row', { name: /Deportivo/ })
    await accion(usuario, 'Deportivo', 'Reactivar')

    expect(await screen.findByText('Se reactivó la categoría Deportivo')).toBeInTheDocument()
    expect(JSON.parse(api.history.post[0].data)).toMatchObject({
      nombre: 'Deportivo',
      colorIdentificador: '#43A047',
    })
  })
})
