import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { aApiError } from './errores'
import { http } from './http'

async function fallo(status: number, cuerpo?: unknown) {
  const api = new MockAdapter(http)
  api.onGet('/x').reply(status, cuerpo)
  const error = await http.get('/x').catch((e: unknown) => e)
  api.restore()
  return aApiError(error)
}

describe('aApiError', () => {
  it('lee el formato estandar con mensaje, ruta y detalles', async () => {
    const resultado = await fallo(400, {
      status: 400,
      mensaje: 'La petición tiene datos inválidos',
      ruta: '/api/evento/save',
      detalles: [{ campo: 'titulo', mensaje: 'titulo es obligatorio' }],
    })

    expect(resultado).toMatchObject({
      status: 400,
      mensaje: 'La petición tiene datos inválidos',
      ruta: '/api/evento/save',
      detalles: [{ campo: 'titulo', mensaje: 'titulo es obligatorio' }],
    })
  })

  it('lee el formato con message y path', async () => {
    const resultado = await fallo(404, {
      message: 'Evento no encontrado: 9',
      path: '/api/evento/9',
    })

    expect(resultado).toMatchObject({
      status: 404,
      mensaje: 'Evento no encontrado: 9',
      ruta: '/api/evento/9',
      detalles: [],
    })
  })

  it('usa un mensaje propio si la respuesta no trae cuerpo util', async () => {
    expect((await fallo(502, '<html>Bad Gateway</html>')).mensaje).toBe(
      'El servidor no pudo atender la petición',
    )
  })

  it('normaliza errores de red y errores que no son de Axios', () => {
    expect(aApiError(new axios.AxiosError('Network Error')).mensaje).toBe(
      'No se pudo conectar con el servidor',
    )
    expect(aApiError(new Error('x'))).toMatchObject({ status: 0, detalles: [] })
  })
})
