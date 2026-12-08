import type { ComponentProps, ReactNode } from 'react'

/** Boleto de feria: talon azul, cortes perforados con muescas y numero de boleto al final. */
export function BoletoFeria({
  talon,
  numero,
  children,
  ...props
}: ComponentProps<'article'> & { talon: ReactNode; numero: number }) {
  return (
    <article {...props} className="flex overflow-hidden rounded-xl border bg-card">
      <div className="flex w-24 shrink-0 flex-col items-center justify-center gap-1 bg-primary p-2 text-primary-foreground sm:w-32">
        {talon}
      </div>
      <Corte />
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:flex-row sm:items-center">
        {children}
      </div>
      <div className="hidden sm:flex" aria-hidden>
        <Corte />
        <p className="flex w-14 items-center justify-center font-mono text-xs tracking-widest text-muted-foreground [writing-mode:vertical-rl]">
          N.º {String(numero).padStart(5, '0')}
        </p>
      </div>
    </article>
  )
}

function Corte() {
  return (
    <div className="relative border-l-2 border-dashed" aria-hidden>
      <span className="absolute -top-2.5 -left-2.75 size-5 rounded-full border bg-background" />
      <span className="absolute -bottom-2.5 -left-2.75 size-5 rounded-full border bg-background" />
    </div>
  )
}
