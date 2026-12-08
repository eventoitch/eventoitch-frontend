import { useId, type ReactNode } from 'react'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'
import { FieldGroup } from '@/shared/ui/field'
import { Spinner } from '@/shared/ui/spinner'

interface FormularioDialogProps {
  titulo: string
  descripcion: string
  boton: string
  enviando: boolean
  /** Error de la mutacion; se muestra arriba del formulario. */
  error: unknown
  alEnviar: React.FormEventHandler<HTMLFormElement>
  alCerrar: () => void
  children: ReactNode
}

/** Dialog de shadcn con un formulario: error del servidor, campos y botones. */
export function FormularioDialog({
  titulo,
  descripcion,
  boton,
  enviando,
  error,
  alEnviar,
  alCerrar,
  children,
}: FormularioDialogProps) {
  const id = useId()
  return (
    <Dialog open onOpenChange={(abierto) => !abierto && alCerrar()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl [&>[data-slot=dialog-close]]:text-primary-foreground">
        <DialogHeader className="-mx-4 -mt-4 rounded-t-xl bg-linear-to-br from-primary to-primary/75 p-4 pr-12 text-primary-foreground">
          <DialogTitle>{titulo}</DialogTitle>
          <DialogDescription className="text-primary-foreground/90">
            {descripcion}
          </DialogDescription>
        </DialogHeader>
        <form id={id} noValidate onSubmit={alEnviar}>
          <FieldGroup className="gap-4">
            {error ? (
              <Alert variant="destructive">
                <AlertDescription>{leerErrorApi(error).mensaje}</AlertDescription>
              </Alert>
            ) : null}
            {children}
          </FieldGroup>
        </form>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancelar</Button>
          </DialogClose>
          <Button type="submit" form={id} disabled={enviando}>
            {enviando && <Spinner data-icon="inline-start" />}
            {boton}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
