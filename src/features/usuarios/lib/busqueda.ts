/** Parametros de GET /usuarios que salen del buscador. */
export type ParametrosBusqueda = { nombre?: string; email?: string; numeroControl?: string }

/**
 * Un solo buscador para tres filtros de ms-usuarios, que se combinan con AND: con "@" busca por
 * correo, con algun digito por numero de control (o RFC) y si no, por nombre completo.
 */
export function parametrosDeBusqueda(texto: string): ParametrosBusqueda {
  const valor = texto.trim()
  if (!valor) return {}
  if (valor.includes('@')) return { email: valor }
  if (/\d/.test(valor)) return { numeroControl: valor }
  return { nombre: valor }
}
