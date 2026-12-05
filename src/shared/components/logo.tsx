import { useId } from 'react'

/**
 * Simbolo de EventoITCH: el gafete del evento con su ranura para el cordon y un patron de QR
 * (tres esquinas de QR y un modulo solido). Toma el color del texto (`currentColor`), asi que
 * funciona en modo claro y oscuro. Los huecos son una mascara: se ve el fondo a traves de ellos.
 * Es decorativo; el enlace o texto que lo acompana lleva el nombre.
 * Mismo dibujo que `public/favicon.svg`.
 */
export function Logo({ className }: { className?: string }) {
  const mascara = `logo-huecos-${useId()}`
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <defs>
        <mask id={mascara}>
          <rect width="64" height="64" fill="#fff" />
          <rect x="26" y="5.5" width="12" height="3.5" rx="1.75" fill="#000" />
          <g fill="none" stroke="#000" strokeWidth="2.4">
            <rect x="21.45" y="28.2" width="8.1" height="8.1" rx="1" />
            <rect x="34.45" y="28.2" width="8.1" height="8.1" rx="1" />
            <rect x="21.45" y="41.2" width="8.1" height="8.1" rx="1" />
          </g>
          <g fill="#000">
            <rect x="24.05" y="30.8" width="2.9" height="2.9" rx="0.5" />
            <rect x="37.05" y="30.8" width="2.9" height="2.9" rx="0.5" />
            <rect x="24.05" y="43.8" width="2.9" height="2.9" rx="0.5" />
            <rect x="33.25" y="40" width="10.5" height="10.5" rx="1.6" />
          </g>
        </mask>
      </defs>
      <rect
        x="11.5"
        y="2"
        width="41"
        height="60"
        rx="5.5"
        fill="currentColor"
        mask={`url(#${mascara})`}
      />
    </svg>
  )
}
