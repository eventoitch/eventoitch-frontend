import { imagenDeEvento } from './imagenes-portada'

describe('imagenDeEvento', () => {
  it('un evento al aire libre usa una imagen al aire libre', () => {
    expect(imagenDeEvento({ idEvento: 3, esAlAireLibre: true }).src).toBe('/portada-torneo.webp')
  })

  it('un evento en interior nunca usa la imagen del torneo y es estable por id', () => {
    for (let id = 1; id <= 20; id++) {
      const imagen = imagenDeEvento({ idEvento: id, esAlAireLibre: false })
      expect(imagen.src).not.toBe('/portada-torneo.webp')
      expect(imagenDeEvento({ idEvento: id, esAlAireLibre: false })).toBe(imagen)
    }
  })
})
