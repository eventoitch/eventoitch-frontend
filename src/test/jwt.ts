/** Arma un JWT sin firma valida: el frontend solo lee los claims, la firma la valida el backend. */
export function jwtDePrueba(claims: Record<string, unknown>): string {
  const base64url = (valor: object) => {
    const bytes = new TextEncoder().encode(JSON.stringify(valor))
    return btoa(String.fromCharCode(...bytes))
      .replace(/=+$/, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
  }
  return `${base64url({ alg: 'HS256', typ: 'JWT' })}.${base64url(claims)}.firma`
}

export const CLAIMS_ESTUDIANTE = {
  sub: 'ana@itch.edu.mx',
  usuarioId: 7,
  rol: 'ESTUDIANTE',
  tipo: 'ACCESS',
}
