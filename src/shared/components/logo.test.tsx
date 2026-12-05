import { render } from '@testing-library/react'
import { Logo } from './logo'

describe('Logo', () => {
  it('cada logo usa su propia mascara aunque haya varios en la pagina', () => {
    const { container } = render(
      <>
        <Logo />
        <Logo />
      </>,
    )

    const mascaras = [...container.querySelectorAll('mask')].map((m) => m.id)
    expect(new Set(mascaras).size).toBe(2)
    container.querySelectorAll('svg').forEach((svg, i) => {
      expect(svg.querySelector('[mask]')).toHaveAttribute('mask', `url(#${mascaras[i]})`)
      expect(svg).toHaveAttribute('aria-hidden', 'true')
    })
  })
})
