import { useId, type ComponentProps, type ReactNode } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface Base {
  etiqueta: string
  error?: string
}

const claseSeleccion =
  'flex h-8 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 disabled:pointer-events-none disabled:opacity-50 dark:bg-input/30'

function Envoltura({ id, etiqueta, error, children }: Base & { id: string; children: ReactNode }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{etiqueta}</Label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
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
      <Input {...props} {...accesibilidad(id, error)} />
    </Envoltura>
  )
}

export function CampoSeleccion({
  etiqueta,
  error,
  className,
  ...props
}: Base & ComponentProps<'select'>) {
  const id = useId()
  return (
    <Envoltura id={id} etiqueta={etiqueta} error={error}>
      <select className={cn(claseSeleccion, className)} {...props} {...accesibilidad(id, error)} />
    </Envoltura>
  )
}
