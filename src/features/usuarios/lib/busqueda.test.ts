import { parametrosDeBusqueda } from './busqueda'

describe('parametrosDeBusqueda', () => {
  it('elige el filtro segun lo que se escribe', () => {
    expect(parametrosDeBusqueda('ana@itch')).toEqual({ email: 'ana@itch' })
    expect(parametrosDeBusqueda(' 2152 ')).toEqual({ numeroControl: '2152' })
    expect(parametrosDeBusqueda('LOPR800101')).toEqual({ numeroControl: 'LOPR800101' })
    expect(parametrosDeBusqueda('Ana López')).toEqual({ nombre: 'Ana López' })
    expect(parametrosDeBusqueda('   ')).toEqual({})
  })
})
