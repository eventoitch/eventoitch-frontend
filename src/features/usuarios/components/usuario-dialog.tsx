import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, type FieldValues, type Path } from 'react-hook-form'
import { toast } from 'sonner'
import { ROLES, tituloRol } from '@/features/auth'
import { EtiquetaCampo } from '@/shared/components/etiqueta-campo'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { marcarErroresDeCampo, NOTA_OBLIGATORIOS } from '@/shared/lib/formularios'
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
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { Separator } from '@/shared/ui/separator'
import { Spinner } from '@/shared/ui/spinner'
import { useCrearUsuario, useEditarUsuario } from '../queries/useAdminUsuarios'
import {
  altaUsuarioSchema,
  usuarioAdminSchema,
  type AltaUsuarioForm,
  type UsuarioAdminForm,
} from '../schemas/usuarioAdminSchema'
import type { Usuario } from '../types/usuario'

const ID_FORMULARIO = 'usuario-admin'
const CAMPOS_SERVIDOR = [
  'nombre',
  'apellidos',
  'numeroControl',
  'email',
  'telefono',
  'tipoUsuario',
] as const

const VACIO: AltaUsuarioForm = {
  nombre: '',
  apellidos: '',
  numeroControl: '',
  email: '',
  telefono: '',
  tipoUsuario: 'ESTUDIANTE',
  password: '',
  confirmarPassword: '',
}

const nombreCompleto = (u: { nombre: string; apellidos: string }) => `${u.nombre} ${u.apellidos}`

interface UsuarioDialogProps {
  open: boolean
  onOpenChange: (abierto: boolean) => void
  /** Sin usuario es un alta; con usuario, su edicion. */
  usuario?: Usuario
  /** El administrador se edita a si mismo: no puede cambiar su propio rol. */
  esUnoMismo?: boolean
}

/** Alta o edicion de un usuario por el administrador. En el alta tambien se asigna su contrasena. */
export function UsuarioDialog({
  open,
  onOpenChange,
  usuario,
  esUnoMismo = false,
}: UsuarioDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{usuario ? 'Editar usuario' : 'Nuevo usuario'}</DialogTitle>
          <DialogDescription>
            {usuario
              ? 'Cambiar el rol cambia lo que la persona puede hacer en la app.'
              : 'Crea cuentas de docentes, organizadores, invitados o administradores. Los estudiantes también pueden registrarse solos.'}
          </DialogDescription>
        </DialogHeader>
        {usuario ? (
          <Edicion
            usuario={usuario}
            esUnoMismo={esUnoMismo}
            alTerminar={() => onOpenChange(false)}
          />
        ) : (
          <Alta alTerminar={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function Alta({ alTerminar }: { alTerminar: () => void }) {
  const crear = useCrearUsuario()
  const form = useForm<AltaUsuarioForm>({
    resolver: zodResolver(altaUsuarioSchema),
    defaultValues: VACIO,
  })

  function onSubmit(datos: AltaUsuarioForm) {
    crear.mutate(datos, {
      onSuccess: ({ usuario, conContrasena }) => {
        if (conContrasena) {
          toast.success(`${nombreCompleto(usuario)} ya puede iniciar sesión`)
        } else {
          toast.warning(`${nombreCompleto(usuario)} se creó, pero sin contraseña`, {
            description: 'Asígnala desde su fila con "Asignar contraseña".',
          })
        }
        alTerminar()
      },
      onError: (e) => marcarErroresDeCampo(leerErrorApi(e).campos, form.setError, CAMPOS_SERVIDOR),
    })
  }

  return (
    <Formulario
      form={form}
      onSubmit={onSubmit}
      error={crear.error}
      enviando={crear.isPending}
      boton="Crear usuario"
    >
      <Separator />
      <Field className="grid gap-4 sm:grid-cols-2">
        <Campo
          form={form}
          name="password"
          etiqueta="Contraseña inicial"
          type="password"
          autoComplete="new-password"
        />
        <Campo
          form={form}
          name="confirmarPassword"
          etiqueta="Confirmar contraseña"
          type="password"
          autoComplete="new-password"
        />
      </Field>
      <FieldDescription>
        Compártela con la persona; podrá cambiarla desde su perfil. Mínimo 8 caracteres.
      </FieldDescription>
    </Formulario>
  )
}

function Edicion({
  usuario,
  esUnoMismo,
  alTerminar,
}: {
  usuario: Usuario
  esUnoMismo: boolean
  alTerminar: () => void
}) {
  const editar = useEditarUsuario(usuario.id)
  const form = useForm<UsuarioAdminForm>({
    resolver: zodResolver(usuarioAdminSchema),
    defaultValues: {
      nombre: usuario.nombre,
      apellidos: usuario.apellidos,
      numeroControl: usuario.numeroControl,
      email: usuario.email,
      telefono: usuario.telefono ?? '',
      tipoUsuario: usuario.tipoUsuario,
    },
  })

  function onSubmit(datos: UsuarioAdminForm) {
    editar.mutate(datos, {
      onSuccess: (guardado) => {
        toast.success(`Se guardaron los cambios de ${nombreCompleto(guardado)}`)
        alTerminar()
      },
      onError: (e) => marcarErroresDeCampo(leerErrorApi(e).campos, form.setError, CAMPOS_SERVIDOR),
    })
  }

  return (
    <Formulario
      form={form}
      onSubmit={onSubmit}
      error={editar.error}
      enviando={editar.isPending}
      boton="Guardar cambios"
      rolBloqueado={esUnoMismo}
    />
  )
}

interface FormularioProps<T extends UsuarioAdminForm> {
  form: ReturnType<typeof useForm<T>>
  onSubmit: (datos: T) => void
  error: unknown
  enviando: boolean
  boton: string
  rolBloqueado?: boolean
  children?: React.ReactNode
}

function Formulario<T extends UsuarioAdminForm>({
  form,
  onSubmit,
  error,
  enviando,
  boton,
  rolBloqueado = false,
  children,
}: FormularioProps<T>) {
  const errorApi = error ? leerErrorApi(error) : null
  const errorGeneral =
    errorApi && Object.keys(errorApi.campos).length === 0 ? errorApi.mensaje : null
  const f = form as unknown as ReturnType<typeof useForm<UsuarioAdminForm>>

  return (
    <>
      <form id={ID_FORMULARIO} noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup className="gap-4">
          {errorGeneral && (
            <Alert variant="destructive">
              <AlertDescription>{errorGeneral}</AlertDescription>
            </Alert>
          )}
          <Field className="grid gap-4 sm:grid-cols-2">
            <Campo form={f} name="nombre" etiqueta="Nombre" autoComplete="off" />
            <Campo form={f} name="apellidos" etiqueta="Apellidos" autoComplete="off" />
          </Field>
          <Field className="grid gap-4 sm:grid-cols-2">
            <Campo
              form={f}
              name="numeroControl"
              etiqueta="Número de control o RFC"
              autoComplete="off"
            />
            <Controller
              name="tipoUsuario"
              control={f.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <EtiquetaCampo htmlFor={field.name} obligatorio>
                    Rol
                  </EtiquetaCampo>
                  <NativeSelect
                    {...field}
                    id={field.name}
                    disabled={rolBloqueado}
                    className="w-full"
                  >
                    {ROLES.map((rol) => (
                      <NativeSelectOption key={rol} value={rol}>
                        {tituloRol(rol)}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  {rolBloqueado && (
                    <FieldDescription>No puedes cambiar tu propio rol.</FieldDescription>
                  )}
                </Field>
              )}
            />
          </Field>
          <Campo form={f} name="email" etiqueta="Correo" type="email" autoComplete="off" />
          <Campo
            form={f}
            name="telefono"
            etiqueta="Teléfono (opcional)"
            type="tel"
            autoComplete="off"
            opcional
          />
          {children}
          <FieldDescription>{NOTA_OBLIGATORIOS}</FieldDescription>
        </FieldGroup>
      </form>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline">Cancelar</Button>
        </DialogClose>
        <Button type="submit" form={ID_FORMULARIO} disabled={enviando}>
          {enviando && <Spinner data-icon="inline-start" />}
          {boton}
        </Button>
      </DialogFooter>
    </>
  )
}

interface CampoProps<T extends FieldValues> {
  form: ReturnType<typeof useForm<T>>
  name: Path<T>
  etiqueta: string
  type?: string
  autoComplete: string
  opcional?: boolean
}

function Campo<T extends FieldValues>({
  form,
  name,
  etiqueta,
  type = 'text',
  autoComplete,
  opcional = false,
}: CampoProps<T>) {
  return (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <EtiquetaCampo htmlFor={`usuario-${field.name}`} obligatorio={!opcional}>
            {etiqueta}
          </EtiquetaCampo>
          <Input
            {...field}
            id={`usuario-${field.name}`}
            type={type}
            autoComplete={autoComplete}
            required={!opcional}
            aria-invalid={fieldState.invalid}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}
