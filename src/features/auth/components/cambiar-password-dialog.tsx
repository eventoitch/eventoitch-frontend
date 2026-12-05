import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { EtiquetaCampo } from '@/shared/components/etiqueta-campo'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { marcarErroresDeCampo } from '@/shared/lib/formularios'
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
import { Field, FieldDescription, FieldError, FieldGroup } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Spinner } from '@/shared/ui/spinner'
import { useCambiarPassword } from '../queries/useSesionMutations'
import { cambioPasswordSchema, type CambioPasswordForm } from '../schemas/cambioPasswordSchema'

const VACIO: CambioPasswordForm = { passwordActual: '', passwordNueva: '', confirmarPassword: '' }
const CAMPOS = ['passwordActual', 'passwordNueva'] as const
const ID_FORMULARIO = 'cambiar-password'

interface CambiarPasswordDialogProps {
  open: boolean
  onOpenChange: (abierto: boolean) => void
}

/**
 * Cambio de contrasena del usuario de la sesion (PUT /auth/password). Al guardarse, la sesion sigue en
 * este dispositivo con el token nuevo y se cierra en los demas; se avisa con un toast.
 */
export function CambiarPasswordDialog({ open, onOpenChange }: CambiarPasswordDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Cambiar contraseña</DialogTitle>
          <DialogDescription>
            Al cambiarla, tu sesión se cerrará en los demás dispositivos.
          </DialogDescription>
        </DialogHeader>
        <Formulario alTerminar={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function Formulario({ alTerminar }: { alTerminar: () => void }) {
  const cambiar = useCambiarPassword()
  const form = useForm<CambioPasswordForm>({
    resolver: zodResolver(cambioPasswordSchema),
    defaultValues: VACIO,
  })
  const error = cambiar.error && leerErrorApi(cambiar.error)
  const errorGeneral = error && Object.keys(error.campos).length === 0 ? error.mensaje : null

  function onSubmit(datos: CambioPasswordForm) {
    cambiar.mutate(datos, {
      onSuccess: () => {
        toast.success('Tu contraseña se cambió', {
          description: 'Usa la nueva la próxima vez que inicies sesión.',
        })
        alTerminar()
      },
      onError: (e) => marcarErroresDeCampo(leerErrorApi(e).campos, form.setError, CAMPOS),
    })
  }

  const campo = (
    name: keyof CambioPasswordForm,
    etiqueta: string,
    autoComplete: string,
    ayuda?: string,
  ) => (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <EtiquetaCampo htmlFor={field.name} obligatorio>
            {etiqueta}
          </EtiquetaCampo>
          <Input
            {...field}
            id={field.name}
            type="password"
            autoComplete={autoComplete}
            required
            aria-invalid={fieldState.invalid}
          />
          {ayuda && <FieldDescription>{ayuda}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )

  return (
    <>
      <form id={ID_FORMULARIO} noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup className="gap-4">
          {errorGeneral && (
            <Alert variant="destructive">
              <AlertDescription>{errorGeneral}</AlertDescription>
            </Alert>
          )}
          {campo('passwordActual', 'Contraseña actual', 'current-password')}
          {campo(
            'passwordNueva',
            'Contraseña nueva',
            'new-password',
            'Debe tener al menos 8 caracteres.',
          )}
          {campo('confirmarPassword', 'Confirmar contraseña nueva', 'new-password')}
        </FieldGroup>
      </form>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline">Cancelar</Button>
        </DialogClose>
        <Button type="submit" form={ID_FORMULARIO} disabled={cambiar.isPending}>
          {cambiar.isPending && <Spinner data-icon="inline-start" />}
          Cambiar contraseña
        </Button>
      </DialogFooter>
    </>
  )
}
