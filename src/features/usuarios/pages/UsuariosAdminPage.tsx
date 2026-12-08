import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon,
  SearchIcon,
  UserPlusIcon,
  UsersIcon,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ROLES, tituloRol, useSesion, type Rol } from '@/features/auth'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { useRetardado } from '@/shared/lib/use-retardado'
import { Alert, AlertDescription } from '@/shared/ui/alert'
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
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/shared/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/shared/ui/input-group'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { Skeleton } from '@/shared/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/toggle-group'
import { AsignarContrasenaDialog } from '../components/asignar-contrasena-dialog'
import { UsuarioDialog } from '../components/usuario-dialog'
import { parametrosDeBusqueda } from '../lib/busqueda'
import { useDarDeBaja, useReactivar, useUsuarios } from '../queries/useAdminUsuarios'
import { useFotografia } from '../queries/usePerfil'
import type { Usuario } from '../types/usuario'

const nombreCompleto = (u: Usuario) => `${u.nombre} ${u.apellidos}`

/**
 * Administracion de usuarios (ms-usuarios + ms-autenticacion): buscar, filtrar por rol y estado, dar
 * de alta con contrasena inicial, editar datos y rol, asignar contrasena, dar de baja y reactivar.
 * ms-usuarios impide que el administrador se de de baja o se quite el rol a si mismo.
 */
export function UsuariosAdminPage() {
  const sesion = useSesion()
  const [texto, setTexto] = useState('')
  const [rol, setRol] = useState<Rol | ''>('')
  const [estado, setEstado] = useState<0 | 1>(1)
  const [pagina, setPagina] = useState(0)
  const [dialogo, setDialogo] = useState<{ usuario?: Usuario } | null>(null)
  const [paraContrasena, setParaContrasena] = useState<Usuario | null>(null)
  const [paraBaja, setParaBaja] = useState<Usuario | null>(null)
  const busqueda = useRetardado(texto)

  const usuarios = useUsuarios({
    ...parametrosDeBusqueda(busqueda),
    ...(rol && { tipoUsuario: rol }),
    estado,
    page: pagina,
  })
  const darDeBaja = useDarDeBaja()
  const reactivar = useReactivar()

  const filtrar = (cambio: () => void) => {
    cambio()
    setPagina(0)
  }

  function confirmarBaja() {
    if (!paraBaja) return
    const usuario = paraBaja
    darDeBaja.mutate(usuario.id, {
      onSuccess: () => toast.success(`Se dio de baja a ${nombreCompleto(usuario)}`),
      onError: (e) => toast.error(leerErrorApi(e).mensaje),
    })
  }

  function reactivarUsuario(usuario: Usuario) {
    reactivar.mutate(usuario.id, {
      onSuccess: () => toast.success(`Se reactivó la cuenta de ${nombreCompleto(usuario)}`),
      onError: (e) => toast.error(leerErrorApi(e).mensaje),
    })
  }

  const datos = usuarios.data
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <InputGroup className="lg:max-w-xs">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label="Buscar usuarios"
            placeholder="Nombre, correo o número de control"
            value={texto}
            onChange={(e) => filtrar(() => setTexto(e.target.value))}
          />
        </InputGroup>
        <NativeSelect
          aria-label="Filtrar por rol"
          value={rol}
          onChange={(e) => filtrar(() => setRol(e.target.value as Rol | ''))}
        >
          <NativeSelectOption value="">Todos los roles</NativeSelectOption>
          {ROLES.map((r) => (
            <NativeSelectOption key={r} value={r}>
              {tituloRol(r)}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <ToggleGroup
          type="single"
          variant="outline"
          aria-label="Estado"
          value={String(estado)}
          onValueChange={(v) => v && filtrar(() => setEstado(Number(v) as 0 | 1))}
        >
          <ToggleGroupItem value="1" className="px-3">
            Activos
          </ToggleGroupItem>
          <ToggleGroupItem value="0" className="px-3">
            Dados de baja
          </ToggleGroupItem>
        </ToggleGroup>
        <Button className="lg:ml-auto" onClick={() => setDialogo({})}>
          <UserPlusIcon data-icon="inline-start" />
          Nuevo usuario
        </Button>
      </div>

      {usuarios.isError ? (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            {leerErrorApi(usuarios.error).mensaje}
            <Button variant="outline" size="sm" onClick={() => usuarios.refetch()}>
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      ) : !datos ? (
        <Skeleton className="h-72 rounded-xl" aria-busy="true" />
      ) : datos.content.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <UsersIcon />
            </EmptyMedia>
            <EmptyTitle>No hay usuarios con esos filtros</EmptyTitle>
            <EmptyDescription>Prueba con otro nombre, rol o estado.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead className="hidden md:table-cell">Número de control</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead className="w-12">
                  <span className="sr-only">Acciones</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody aria-busy={usuarios.isFetching}>
              {datos.content.map((usuario) => (
                <Fila
                  key={usuario.id}
                  usuario={usuario}
                  esUnoMismo={usuario.id === sesion?.usuarioId}
                  alEditar={() => setDialogo({ usuario })}
                  alAsignarContrasena={() => setParaContrasena(usuario)}
                  alDarDeBaja={() => setParaBaja(usuario)}
                  alReactivar={() => reactivarUsuario(usuario)}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {datos && datos.page.totalElements > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
          <span>
            {datos.page.totalElements === 1 ? '1 usuario' : `${datos.page.totalElements} usuarios`}
          </span>
          <div className="flex items-center gap-2">
            <span>
              Página {datos.page.number + 1} de {datos.page.totalPages}
            </span>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Página anterior"
              disabled={datos.page.number === 0}
              onClick={() => setPagina((p) => p - 1)}
            >
              <ChevronLeftIcon />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Página siguiente"
              disabled={datos.page.number + 1 >= datos.page.totalPages}
              onClick={() => setPagina((p) => p + 1)}
            >
              <ChevronRightIcon />
            </Button>
          </div>
        </div>
      )}

      <UsuarioDialog
        key={dialogo?.usuario?.id ?? 'nuevo'}
        open={dialogo !== null}
        onOpenChange={(abierto) => !abierto && setDialogo(null)}
        usuario={dialogo?.usuario}
        esUnoMismo={dialogo?.usuario?.id === sesion?.usuarioId}
      />
      <AsignarContrasenaDialog
        usuario={paraContrasena}
        onOpenChange={(abierto) => !abierto && setParaContrasena(null)}
      />
      <AlertDialog
        open={paraBaja !== null}
        onOpenChange={(abierto) => !abierto && setParaBaja(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              ¿Dar de baja a {paraBaja && nombreCompleto(paraBaja)}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              No podrá iniciar sesión y se cerrará su sesión abierta. Puedes reactivar su cuenta
              después desde "Dados de baja".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmarBaja}>
              Sí, dar de baja
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

interface FilaProps {
  usuario: Usuario
  esUnoMismo: boolean
  alEditar: () => void
  alAsignarContrasena: () => void
  alDarDeBaja: () => void
  alReactivar: () => void
}

function Fila({
  usuario,
  esUnoMismo,
  alEditar,
  alAsignarContrasena,
  alDarDeBaja,
  alReactivar,
}: FilaProps) {
  const activo = usuario.estado !== 0
  const nombre = nombreCompleto(usuario)
  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-3">
          <Avatar className="size-8">
            <AvatarImage src={useFotografia(usuario)} alt="" className="object-cover" />
            <AvatarFallback className="text-xs">
              {usuario.nombre.charAt(0)}
              {usuario.apellidos.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-medium">
              {nombre}
              {esUnoMismo && <span className="font-normal text-muted-foreground"> (tú)</span>}
            </span>
            <span className="truncate text-xs text-muted-foreground">{usuario.email}</span>
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden tabular-nums md:table-cell">{usuario.numeroControl}</TableCell>
      <TableCell>
        <Badge variant={usuario.tipoUsuario === 'ADMINISTRADOR' ? 'default' : 'secondary'}>
          {tituloRol(usuario.tipoUsuario)}
        </Badge>
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Acciones de ${nombre}`}>
              <MoreHorizontalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {activo ? (
              <>
                <DropdownMenuItem onSelect={alEditar}>Editar</DropdownMenuItem>
                <DropdownMenuItem onSelect={alAsignarContrasena}>
                  Asignar contraseña
                </DropdownMenuItem>
                {!esUnoMismo && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onSelect={alDarDeBaja}>
                      Dar de baja
                    </DropdownMenuItem>
                  </>
                )}
              </>
            ) : (
              <DropdownMenuItem onSelect={alReactivar}>Reactivar</DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}
