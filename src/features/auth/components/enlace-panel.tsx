import { Link } from 'react-router'

/** Sentido del deslizamiento: hacia adelante entra desde la derecha; hacia atras, desde la izquierda. */
type Direccion = 'adelante' | 'atras'

interface EnlacePanelProps extends React.ComponentProps<typeof Link> {
  direccion: Direccion
}

/**
 * Enlace entre los paneles de login y registro. Navega con View Transitions y deja la direccion
 * en `html[data-transicion-panel]`, que es lo que `index.css` usa para elegir hacia donde deslizar.
 */
export function EnlacePanel({ direccion, onClick, ...props }: EnlacePanelProps) {
  return (
    <Link
      {...props}
      viewTransition
      onClick={(evento) => {
        document.documentElement.dataset.transicionPanel = direccion
        onClick?.(evento)
      }}
    />
  )
}
