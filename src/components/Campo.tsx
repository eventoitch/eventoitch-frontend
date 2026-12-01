import { useId, type ComponentProps, type ReactNode } from 'react'

interface Base {
  etiqueta: string
  error?: string
}

const claseControl = 'w-full rounded border border-slate-300 px-3 py-2'

function Envoltura({ id, etiqueta, error, children }: Base & { id: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">
        {etiqueta}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}

const accesibilidad = (id: string, error?: string) => ({
  id,
  'aria-invalid': Boolean(error),
  'aria-describedby': error ? `${id}-error` : undefined,
})

export function Campo({ etiqueta, error, ...props }: Base & ComponentProps<'input'>) {
  const id = useId()
  return (
    <Envoltura id={id} etiqueta={etiqueta} error={error}>
      <input className={claseControl} {...props} {...accesibilidad(id, error)} />
    </Envoltura>
  )
}

export function CampoSeleccion({ etiqueta, error, ...props }: Base & ComponentProps<'select'>) {
  const id = useId()
  return (
    <Envoltura id={id} etiqueta={etiqueta} error={error}>
      <select className={claseControl} {...props} {...accesibilidad(id, error)} />
    </Envoltura>
  )
}
