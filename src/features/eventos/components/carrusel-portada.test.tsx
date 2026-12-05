import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { IMAGENES_PORTADA } from '../lib/imagenes-portada'
import { CarruselPortada } from './carrusel-portada'

describe('CarruselPortada', () => {
  it('muestra todas las imagenes con controles en espanol', async () => {
    render(<CarruselPortada />)

    const carrusel = screen.getByRole('region', { name: 'Imágenes de eventos' })
    expect(within(carrusel).getAllByRole('img')).toHaveLength(IMAGENES_PORTADA.length)
    expect(screen.getByRole('button', { name: 'Imagen anterior' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Imagen siguiente' })).toBeInTheDocument()

    const indicadores = screen.getAllByRole('button', { name: /^Ver imagen \d de \d$/ })
    expect(indicadores).toHaveLength(IMAGENES_PORTADA.length)
    await userEvent.setup().click(indicadores[2])
  })

  it('incluye las imagenes nuevas y las que ya habia', () => {
    const rutas = IMAGENES_PORTADA.map((imagen) => imagen.src)
    expect(rutas).toEqual(
      expect.arrayContaining(['/portada-taller.webp', '/portada-torneo.webp', '/panel-login.webp']),
    )
  })
})
