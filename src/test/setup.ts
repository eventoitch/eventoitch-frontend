import '@testing-library/jest-dom/vitest'

// jsdom no implementa ResizeObserver; los componentes de Radix lo usan para medir.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
