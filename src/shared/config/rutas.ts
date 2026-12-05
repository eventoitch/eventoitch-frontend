/**
 * Rutas de la app que usan varias capas. El catalogo publico vive en "/" y el area con sesion
 * (menu lateral) en "/panel"; tras iniciar sesion o registrarse se entra al panel.
 */
export const RUTAS_APP = {
  catalogo: '/',
  panel: '/panel',
  /** Patron del detalle publico de un evento; `rutaEvento(id)` arma la ruta concreta. */
  evento: '/eventos/:id',
} as const

export const rutaEvento = (id: number) => `/eventos/${id}`
