import { IdCard } from 'lucide-react'

/**
 * Columna derecha de los bloques login-04 y signup-04. El bloque trae una imagen de ejemplo;
 * mientras no haya una institucional se muestra la marca.
 * PENDIENTE: imagen institucional del ITCH para esta columna.
 */
export function PanelMarca() {
  return (
    <div className="relative hidden flex-col items-center justify-center gap-4 bg-muted p-8 text-center md:flex">
      <div className="flex size-16 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <IdCard className="size-8" />
      </div>
      <p className="text-xl font-semibold">EventoITCH</p>
    </div>
  )
}
