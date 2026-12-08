export type Cielo = 'sol' | 'nube' | 'lluvia' | 'tormenta'

const NUBE = 'M18 46a11 11 0 0 1 1-22 15 15 0 0 1 28-2 12 12 0 0 1-1 24Z'

/** Icono animado del cielo. Se queda quieto si el sistema pide reducir el movimiento. */
export function IconoClima({ cielo, className }: { cielo: Cielo; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" data-cielo={cielo}>
      {(cielo === 'sol' || cielo === 'nube') && (
        <g transform={cielo === 'nube' ? 'translate(10 -8) scale(0.75)' : undefined}>
          <g className="origin-[32px_32px] motion-safe:animate-[spin_14s_linear_infinite]">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((giro) => (
              <rect
                key={giro}
                x="30"
                y="4"
                width="4"
                height="10"
                rx="2"
                fill="#fbbf24"
                transform={`rotate(${giro} 32 32)`}
              />
            ))}
          </g>
          <circle cx="32" cy="32" r="13" fill="#fbbf24" />
        </g>
      )}
      {cielo !== 'sol' && (
        <path
          d={NUBE}
          fill="#e2e8f0"
          className="motion-safe:animate-[flotar_4s_ease-in-out_infinite]"
        />
      )}
      {(cielo === 'lluvia' || cielo === 'tormenta') &&
        [20, 31, 42].map((x, i) => (
          <line
            key={x}
            x1={x}
            y1="48"
            x2={x - 3}
            y2="55"
            stroke="#7dd3fc"
            strokeWidth="3"
            strokeLinecap="round"
            className="motion-safe:animate-[llover_1s_linear_infinite]"
            style={{ animationDelay: `${i * 0.3}s` }}
          />
        ))}
      {cielo === 'tormenta' && (
        <path
          d="m34 36-8 13h6l-3 11 11-15h-6l4-9Z"
          fill="#fbbf24"
          className="motion-safe:animate-[destello_2.5s_linear_infinite]"
        />
      )}
    </svg>
  )
}
