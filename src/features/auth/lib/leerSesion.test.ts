import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { leerSesion } from './leerSesion'

describe('leerSesion', () => {
  it('obtiene usuarioId, email y rol de un access token', () => {
    expect(leerSesion(jwtDePrueba(CLAIMS_ESTUDIANTE))).toEqual({
      usuarioId: 7,
      email: 'ana@itch.edu.mx',
      rol: 'ESTUDIANTE',
    })
  })

  it('lee claims con caracteres fuera de ASCII', () => {
    const token = jwtDePrueba({ ...CLAIMS_ESTUDIANTE, sub: 'peña@itch.edu.mx' })
    expect(leerSesion(token)?.email).toBe('peña@itch.edu.mx')
  })

  it.each([
    ['sin token', null],
    ['token mal formado', 'no-es-un-jwt'],
    ['token que no es ACCESS', jwtDePrueba({ ...CLAIMS_ESTUDIANTE, tipo: 'REFRESH' })],
    ['rol desconocido', jwtDePrueba({ ...CLAIMS_ESTUDIANTE, rol: 'SUPERUSUARIO' })],
    ['sin usuarioId', jwtDePrueba({ ...CLAIMS_ESTUDIANTE, usuarioId: undefined })],
  ])('devuelve null con %s', (_caso, token) => {
    expect(leerSesion(token)).toBeNull()
  })
})
