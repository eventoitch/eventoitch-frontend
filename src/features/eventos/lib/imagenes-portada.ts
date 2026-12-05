/**
 * Imagenes del carrusel de la portada y de la cabecera del detalle (public/, WebP optimizado). Las de Gemini van primero; las del
 * login y el registro cierran la vuelta. `foco` ajusta el recorte de object-cover.
 */
export const IMAGENES_PORTADA = [
  {
    src: '/portada-taller.webp',
    alt: 'Estudiantes en un taller de programación',
    foco: 'center 45%',
  },
  {
    src: '/portada-feria.webp',
    alt: 'Feria de proyectos con prototipos de robótica',
    foco: 'center 55%',
  },
  { src: '/portada-laboratorio.webp', alt: 'Laboratorio con impresoras 3D', foco: 'center 50%' },
  {
    src: '/portada-torneo.webp',
    alt: 'Partido de fútbol con público en las gradas',
    foco: 'center 55%',
  },
  {
    src: '/panel-login.webp',
    alt: 'Estudiante con su gafete de evento frente al campus',
    foco: 'center 55%',
  },
  {
    src: '/panel-auth.webp',
    alt: 'Estudiantes llegando a un evento en el campus',
    foco: 'center 50%',
  },
] as const

const INTERIOR = IMAGENES_PORTADA.filter((imagen) =>
  ['/portada-taller.webp', '/portada-feria.webp', '/portada-laboratorio.webp'].includes(imagen.src),
)
const AIRE_LIBRE = IMAGENES_PORTADA.find((imagen) => imagen.src === '/portada-torneo.webp')!

/**
 * Imagen de cabecera para el detalle de un evento. Los eventos no traen imagen propia: se elige una
 * acorde (al aire libre o interior) y estable por id, para que no cambie entre visitas.
 * PENDIENTE: imagen por categoria cuando ms-categorias tenga ruta en el gateway.
 */
export function imagenDeEvento(evento: { idEvento: number; esAlAireLibre: boolean | null }) {
  return evento.esAlAireLibre ? AIRE_LIBRE : INTERIOR[evento.idEvento % INTERIOR.length]
}
