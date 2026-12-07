import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/ui/alert-dialog'

export interface Confirmacion {
  titulo: string
  detalle: string
  boton: string
  destructiva?: boolean
  alConfirmar: () => void
}

/** AlertDialog de shadcn para confirmar una accion; abierto mientras haya `confirmacion`. */
export function ConfirmarDialog({
  confirmacion,
  alCerrar,
}: {
  confirmacion: Confirmacion | null
  alCerrar: () => void
}) {
  return (
    <AlertDialog open={confirmacion !== null} onOpenChange={(abierto) => !abierto && alCerrar()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{confirmacion?.titulo}</AlertDialogTitle>
          <AlertDialogDescription>{confirmacion?.detalle}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant={confirmacion?.destructiva ? 'destructive' : 'default'}
            onClick={confirmacion?.alConfirmar}
          >
            {confirmacion?.boton}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
