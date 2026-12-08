import { describe, expect, it } from 'vitest'
import { MODULOS, entradasDelMenu, moduloPorId, esDeSuRol, rolesLegibles } from './modulos'

describe('modulos', () => {
  it('cada modulo tiene una ruta propia', () => {
    const rutas = MODULOS.map((m) => m.ruta)
    expect(new Set(rutas).size).toBe(rutas.length)
  })

  it('cada rol abre solo los modulos de su rol', () => {
    expect(esDeSuRol('ESTUDIANTE', moduloPorId('mis-inscripciones'))).toBe(true)
    expect(esDeSuRol('ESTUDIANTE', moduloPorId('agenda'))).toBe(false)
    expect(esDeSuRol('ORGANIZADOR', moduloPorId('agenda'))).toBe(true)
    expect(esDeSuRol('ORGANIZADOR', moduloPorId('usuarios'))).toBe(false)
    expect(esDeSuRol('ADMINISTRADOR', moduloPorId('usuarios'))).toBe(true)
  })

  it('el menu muestra solo los modulos del rol, sin grupos vacios', () => {
    const grupos = entradasDelMenu('ESTUDIANTE')
    const titulos = grupos.flatMap((g) => g.entradas.map((e) => e.titulo))

    expect(grupos.map((g) => g.grupo)).toEqual(['Principal', 'Mi actividad'])
    expect(titulos).toContain('Mis inscripciones')
    expect(titulos).not.toContain('Agenda')
    expect(titulos).not.toContain('Usuarios y roles')
  })

  it('el administrador ve los modulos de administracion', () => {
    const grupos = entradasDelMenu('ADMINISTRADOR')
    expect(grupos.map((g) => g.grupo)).toContain('Administración')
    expect(grupos.flatMap((g) => g.entradas.map((e) => e.titulo))).toContain('Usuarios y roles')
  })

  it('el invitado tambien tiene su codigo QR', () => {
    expect(esDeSuRol('INVITADO', moduloPorId('mi-qr'))).toBe(true)
  })

  it('nombra los roles en espanol', () => {
    expect(rolesLegibles(['DOCENTE', 'ORGANIZADOR', 'ADMINISTRADOR'])).toBe(
      'Docente, Organizador y Administrador',
    )
  })
})
