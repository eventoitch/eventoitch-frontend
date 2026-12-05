import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { EtiquetaCampo } from '@/shared/components/etiqueta-campo'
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
import { Field, FieldError, FieldGroup } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Spinner } from '@/shared/ui/spinner'
import { useAsignarContrasena } from '../queries/useAdminUsuarios'
import { contrasenaSchema, type ContrasenaForm } from '../schemas/usuarioAdminSchema'
import type { Usuario } from '../types/usuario'

const ID_FORMULARIO = 'asignar-contrasena'

interface AsignarContrasenaDialogProps {
  usuario: Usuario | null
  onOpenChange: (abierto: boolean) => void
}

/**
 * Asigna o restablece la contrasena de un usuario (PUT /auth/credenciales). Sirve para dar acceso a
 * quien creo el administrador y para quien olvido la suya; cierra la sesion abierta del usuario.
 */
export function AsignarContrasenaDialog({ usuario, onOpenChange }: AsignarContrasenaDialogProps) {
  return (
    <Dialog open={usuario !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Asignar contraseña</DialogTitle>
          <DialogDescription>
            {usuario &&
              `${usuario.nombre} ${usuario.apellidos} usará esta contraseña para entrar. Se cerrará su sesión abierta.`}
          </DialogDescription>
        </DialogHeader>
        {usuario && <Formulario usuario={usuario} alTerminar={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function Formulario({ usuario, alTerminar }: { usuario: Usuario; alTerminar: () => void }) {
  const asignar = useAsignarContrasena()
  const form = useForm<ContrasenaForm>({
    resolver: zodResolver(contrasenaSchema),
    defaultValues: { password: '', confirmarPassword: '' },
  })

  function onSubmit({ password }: ContrasenaForm) {
    asignar.mutate(
      { usuarioId: usuario.id, password },
      {
        onSuccess: () => {
          toast.success(`${usuario.nombre} ${usuario.apellidos} tiene contraseña nueva`)
          alTerminar()
        },
      },
    )
  }

  const campo = (name: keyof ContrasenaForm, etiqueta: string) => (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <EtiquetaCampo htmlFor={`asignar-${field.name}`} obligatorio>
            {etiqueta}
          </EtiquetaCampo>
          <Input
            {...field}
            id={`asignar-${field.name}`}
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={fieldState.invalid}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )

  return (
    <>
      <form id={ID_FORMULARIO} noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup className="gap-4">
          {asignar.isError && (
            <Alert variant="destructive">
              <AlertDescription>{leerErrorApi(asignar.error).mensaje}</AlertDescription>
            </Alert>
          )}
          {campo('password', 'Contraseña nueva')}
          {campo('confirmarPassword', 'Confirmar contraseña')}
        </FieldGroup>
      </form>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline">Cancelar</Button>
        </DialogClose>
        <Button type="submit" form={ID_FORMULARIO} disabled={asignar.isPending}>
          {asignar.isPending && <Spinner data-icon="inline-start" />}
          Asignar
        </Button>
      </DialogFooter>
    </>
  )
}
