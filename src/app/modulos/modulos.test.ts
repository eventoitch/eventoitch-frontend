import { describe, expect, it } from 'vitest'
import { MODULOS, entradasDelMenu, moduloPorId, puedeAbrir, rolesLegibles } from './modulos'

describe('modulos', () => {
  it('cada modulo tiene una ruta propia', () => {
    const rutas = MODULOS.map((m) => m.ruta)
    expect(new Set(rutas).size).toBe(rutas.length)
  })

  it('cada rol abre solo los modulos de su rol', () => {
    expect(puedeAbrir('ESTUDIANTE', moduloPorId('mis-inscripciones'))).toBe(true)
    expect(puedeAbrir('ESTUDIANTE', moduloPorId('agenda'))).toBe(false)
    expect(puedeAbrir('ORGANIZADOR', moduloPorId('agenda'))).toBe(true)
    expect(puedeAbrir('ORGANIZADOR', moduloPorId('usuarios'))).toBe(false)
    expect(puedeAbrir('ADMINISTRADOR', moduloPorId('usuarios'))).toBe(true)
  })

  it('el menu muestra todos los modulos a todos, con candado en los ajenos', () => {
    const grupos = entradasDelMenu('ESTUDIANTE')
    const entradas = grupos.flatMap((g) => g.entradas)

    expect(grupos.map((g) => g.grupo)).toEqual([
      'Principal',
      'Mi actividad',
      'Gestión',
      'Administración',
    ])
    expect(entradas).toHaveLength(MODULOS.length)
    expect(entradas.find((e) => e.titulo === 'Agenda')).toMatchObject({
      bloqueado: true,
      ayuda: 'Solo para Organizador y Administrador',
    })
    expect(entradas.find((e) => e.titulo === 'Mis inscripciones')?.bloqueado).toBe(false)
  })

  it('nombra los roles en espanol', () => {
    expect(rolesLegibles(['DOCENTE', 'ORGANIZADOR', 'ADMINISTRADOR'])).toBe(
      'Docente, Organizador y Administrador',
    )
  })
})
