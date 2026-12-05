import { FieldLabel } from '@/shared/ui/field'

interface EtiquetaCampoProps extends React.ComponentProps<typeof FieldLabel> {
  /** Agrega el "*" de obligatorio; el input debe llevar `required` para los lectores de pantalla. */
  obligatorio?: boolean
}

/**
 * `FieldLabel` de shadcn con la marca de campo obligatorio. El "*" es solo visual: se oculta a los
 * lectores de pantalla porque el `required` del input ya anuncia que es obligatorio.
 */
export function EtiquetaCampo({ obligatorio = false, children, ...props }: EtiquetaCampoProps) {
  return (
    <FieldLabel {...props}>
      {children}
      {obligatorio && (
        <span aria-hidden="true" className="-ml-1 text-destructive">
          *
        </span>
      )}
    </FieldLabel>
  )
}
