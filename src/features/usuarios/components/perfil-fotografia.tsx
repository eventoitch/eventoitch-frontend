import { CameraIcon } from 'lucide-react'
import { useState } from 'react'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar'
import { FieldError } from '@/shared/ui/field'
import { Spinner } from '@/shared/ui/spinner'
import { useFotografia, useSubirFotografia } from '../queries/usePerfil'
import { revisarFotografia } from '../schemas/perfilSchema'
import type { Usuario } from '../types/usuario'

/**
 * Avatar grande del perfil con un boton de camara en la esquina para cambiar la fotografia.
 * El boton es la etiqueta de un input de archivo visualmente oculto, asi que funciona con teclado.
 * La fotografia se revisa (PNG o JPEG, max. 2 MB) antes de subirla.
 */
export function PerfilFotografia({ usuario }: { usuario: Usuario }) {
  const subir = useSubirFotografia(usuario.id)
  const [rechazo, setRechazo] = useState<string | null>(null)
  const error = rechazo ?? (subir.error && leerErrorApi(subir.error).mensaje)

  function elegir(archivo: File | undefined) {
    if (!archivo) return
    const motivo = revisarFotografia(archivo)
    setRechazo(motivo)
    subir.reset()
    if (!motivo) subir.mutate(archivo)
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="relative w-fit">
        <Avatar className="size-24 ring-4 ring-popover">
          <AvatarImage src={useFotografia(usuario)} alt="" className="object-cover" />
          <AvatarFallback className="text-2xl">
            {usuario.nombre.charAt(0)}
            {usuario.apellidos.charAt(0)}
          </AvatarFallback>
        </Avatar>
        <input
          id="perfil-fotografia"
          type="file"
          accept="image/png,image/jpeg"
          className="peer sr-only"
          disabled={subir.isPending}
          onChange={(evento) => {
            elegir(evento.target.files?.[0])
            evento.target.value = ''
          }}
        />
        <label
          htmlFor="perfil-fotografia"
          className="absolute right-0 bottom-0 flex size-8 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-popover transition-transform outline-none peer-focus-visible:ring-ring/50 peer-disabled:cursor-wait hover:scale-105"
        >
          {subir.isPending ? <Spinner /> : <CameraIcon className="size-4" />}
          <span className="sr-only">Cambiar fotografía</span>
        </label>
      </div>
      {error && <FieldError>{error}</FieldError>}
      {subir.isSuccess && (
        <p role="status" className="text-sm text-muted-foreground">
          Tu fotografía se actualizó.
        </p>
      )}
    </div>
  )
}
