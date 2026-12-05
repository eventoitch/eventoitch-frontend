/**
 * Imagenes del carrusel de la portada (public/, WebP optimizado). Las de Gemini van primero; las del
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
