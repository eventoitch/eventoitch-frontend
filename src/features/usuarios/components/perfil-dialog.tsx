import { KeyRoundIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { CambiarPasswordDialog, tituloRol } from '@/features/auth'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { NOTA_OBLIGATORIOS } from '@/shared/lib/formularios'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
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
import { Separator } from '@/shared/ui/separator'
import { Skeleton } from '@/shared/ui/skeleton'
import { Spinner } from '@/shared/ui/spinner'
import { useGuardandoPerfil, usePerfil } from '../queries/usePerfil'
import type { Usuario } from '../types/usuario'
import { PerfilForm } from './perfil-form'
import { PerfilFotografia } from './perfil-fotografia'

interface PerfilDialogProps {
  open: boolean
  onOpenChange: (abierto: boolean) => void
}

/**
 * Perfil del usuario con sesion en un modal: portada, fotografia, datos de la cuenta (solo
 * lectura) y datos personales editables. Al cerrarse se desmonta, asi que lo no guardado se pierde.
 */
export function PerfilDialog({ open, onOpenChange }: PerfilDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="gap-0 overflow-hidden p-0 sm:max-w-lg">
        <Portada />
        <Contenido alGuardar={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

/** Franja con la imagen del gafete, desvanecida hacia el fondo del modal. */
function Portada() {
  return (
    <div className="relative h-28 sm:h-32">
      <img
        src="/panel-login.webp"
        alt=""
        className="size-full object-cover object-[center_60%] dark:brightness-75"
      />
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-popover/30 to-popover" />
      <DialogClose asChild>
        <Button
          variant="secondary"
          size="icon-sm"
          className="absolute top-3 right-3 rounded-full bg-popover/70 backdrop-blur-sm"
        >
          <XIcon />
          <span className="sr-only">Cerrar</span>
        </Button>
      </DialogClose>
    </div>
  )
}

function Contenido({ alGuardar }: { alGuardar: () => void }) {
  const perfil = usePerfil()

  if (perfil.isPending) {
    return (
      <div className="flex flex-col gap-4 px-6 pb-6" aria-busy="true">
        <DialogTitle className="sr-only">Mi perfil</DialogTitle>
        <Skeleton className="-mt-12 size-24 rounded-full ring-4 ring-popover" />
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    )
  }
  if (perfil.isError) {
    return (
      <div className="px-6 pb-6">
        <DialogTitle className="mb-3">Mi perfil</DialogTitle>
        <Alert variant="destructive">
          <AlertDescription>{leerErrorApi(perfil.error).mensaje}</AlertDescription>
        </Alert>
      </div>
    )
  }
  return <Perfil usuario={perfil.data} alGuardar={alGuardar} />
}

const ID_FORMULARIO = 'perfil-datos-personales'

function Perfil({ usuario, alGuardar }: { usuario: Usuario; alGuardar: () => void }) {
  const guardando = useGuardandoPerfil()
  return (
    <>
      <div className="flex flex-col gap-5 px-6 pb-6">
        <div className="-mt-12">
          <PerfilFotografia usuario={usuario} />
        </div>
        <DialogHeader className="gap-1 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle className="text-xl">
              {usuario.nombre} {usuario.apellidos}
            </DialogTitle>
            <Badge variant="outline">{tituloRol(usuario.tipoUsuario)}</Badge>
          </div>
          <DialogDescription>{usuario.email}</DialogDescription>
        </DialogHeader>
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <Dato termino="Número de control" valor={usuario.numeroControl} />
          <Dato termino="Teléfono" valor={usuario.telefono ?? 'Sin registrar'} />
        </dl>
        <Separator />
        <section className="grid gap-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
          <div className="flex flex-col gap-1 text-sm">
            <h3 className="font-medium">Datos personales</h3>
            <p className="text-muted-foreground">
              El correo, el número de control y el rol solo los cambia un administrador.
            </p>
            <p className="text-muted-foreground">{NOTA_OBLIGATORIOS}</p>
          </div>
          <PerfilForm id={ID_FORMULARIO} usuario={usuario} alGuardar={alGuardar} />
        </section>
        <Separator />
        <Seguridad />
      </div>
      <DialogFooter className="mx-0 mb-0">
        <DialogClose asChild>
          <Button variant="outline">Cancelar</Button>
        </DialogClose>
        <Button type="submit" form={ID_FORMULARIO} disabled={guardando}>
          {guardando && <Spinner data-icon="inline-start" />}
          Guardar cambios
        </Button>
      </DialogFooter>
    </>
  )
}

function Dato({ termino, valor }: { termino: string; valor: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-muted-foreground">{termino}</dt>
      <dd className="font-medium">{valor}</dd>
    </div>
  )
}

/** Renglon de seguridad: abre el cambio de contrasena en un dialogo aparte. */
function Seguridad() {
  const [abierto, setAbierto] = useState(false)
  return (
    <section className="grid gap-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
      <div className="flex flex-col gap-1 text-sm">
        <h3 className="font-medium">Seguridad</h3>
        <p className="text-muted-foreground">Tu contraseña para iniciar sesión.</p>
      </div>
      <div className="flex items-start">
        <Button variant="outline" onClick={() => setAbierto(true)}>
          <KeyRoundIcon data-icon="inline-start" />
          Cambiar contraseña
        </Button>
      </div>
      <CambiarPasswordDialog open={abierto} onOpenChange={setAbierto} />
    </section>
  )
}
