import '@testing-library/jest-dom/vitest'
import { configure } from '@testing-library/react'

// Con todos los archivos en paralelo, montar la app completa puede pasar del segundo por defecto.
configure({ asyncUtilTimeout: 3000 })

// jsdom no implementa ResizeObserver; los componentes de Radix lo usan para medir.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// jsdom no implementa matchMedia; el sidebar lo usa (useIsMobile) para elegir la version movil.
window.matchMedia ??= (query: string) =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  }) as MediaQueryList

// jsdom no implementa URL.createObjectURL; la fotografia del perfil se muestra desde un Blob.
URL.createObjectURL ??= () => 'blob:prueba'
URL.revokeObjectURL ??= () => {}

// jsdom no implementa IntersectionObserver; el carrusel (Embla) lo usa para saber que imagen se ve.
globalThis.IntersectionObserver ??= class {
  readonly root = null
  readonly rootMargin = ''
  readonly thresholds = []
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
} as unknown as typeof IntersectionObserver
