import { act, renderHook } from '@testing-library/react'
import { tokenStore } from '@/shared/api'
import { CLAIMS_ESTUDIANTE, jwtDePrueba } from '@/test/jwt'
import { useSesion } from './useSesion'

describe('useSesion', () => {
  afterEach(() => tokenStore.set(null))

  it('se actualiza cuando se inicia y se cierra la sesion', () => {
    const { result } = renderHook(() => useSesion())
    expect(result.current).toBeNull()

    act(() => tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE)))
    expect(result.current).toEqual({ usuarioId: 7, email: 'ana@itch.edu.mx', rol: 'ESTUDIANTE' })

    act(() => tokenStore.set(null))
    expect(result.current).toBeNull()
  })

  it('devuelve el mismo objeto mientras el token no cambia', () => {
    tokenStore.set(jwtDePrueba(CLAIMS_ESTUDIANTE))
    const { result, rerender } = renderHook(() => useSesion())
    const primera = result.current
    rerender()
    expect(result.current).toBe(primera)
  })
})
