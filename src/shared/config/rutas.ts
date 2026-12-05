/**
 * Rutas de la app que usan varias capas. El catalogo publico vive en "/" y el area con sesion
 * (menu lateral) en "/panel"; tras iniciar sesion o registrarse se entra al panel.
 */
export const RUTAS_APP = {
  catalogo: '/',
  panel: '/panel',
} as const
