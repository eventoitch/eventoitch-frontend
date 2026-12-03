import { AxiosError, AxiosHeaders } from 'axios'
import { leerErrorApi } from './errorApi'

function respuesta(status: number, data: unknown) {
  return new AxiosError('fallo', 'ERR', undefined, undefined, {
    status,
    data,
    statusText: '',
    headers: {},
    config: { headers: new AxiosHeaders() },
  })
}

describe('leerErrorApi', () => {
  it('usa el mensaje y los detalles del formato comun', () => {
    const error = respuesta(400, {
      status: 400,
      mensaje: 'La petición tiene datos inválidos',
      detalles: [{ campo: 'email', mensaje: 'debe ser un correo' }],
    })
    expect(leerErrorApi(error)).toEqual({
      status: 400,
      mensaje: 'La petición tiene datos inválidos',
      campos: { email: 'debe ser un correo' },
    })
  })

  it('sin respuesta del servidor avisa que no hay conexion', () => {
    expect(leerErrorApi(new AxiosError('Network Error'))).toEqual({
      status: 0,
      mensaje: 'No se pudo conectar con el servidor. Revisa tu conexión e intenta de nuevo.',
      campos: {},
    })
  })

  it('con un cuerpo que no es el formato comun da un mensaje general', () => {
    expect(leerErrorApi(respuesta(502, '<html>Bad gateway</html>')).mensaje).toBe(
      'El servicio no respondió. Intenta de nuevo en unos minutos.',
    )
  })
})
