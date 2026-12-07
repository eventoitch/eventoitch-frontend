import { MoreHorizontalIcon, PlusIcon, SearchIcon, TagsIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { leerErrorApi } from '@/shared/lib/errorApi'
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
import { Skeleton } from '@/shared/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/toggle-group'
import { CategoriaDialog } from '../components/categoria-dialog'
import { filtrarCategorias } from '../lib/busqueda'
import {
  useCategorias,
  useEliminarCategoria,
  useRegistrarCategoria,
} from '../queries/useCategorias'
import type { Categoria } from '../types/categoria'

/**
 * Catalogo de categorias de eventos (ms-categorias): buscar, crear, editar, eliminar (borrado logico)
 * y reactivar. Reactivar vuelve a registrar el mismo nombre: el servicio recupera la categoria con su id.
 */
export function CategoriasAdminPage() {
  const [eliminadas, setEliminadas] = useState(false)
  const [texto, setTexto] = useState('')
  const [dialogo, setDialogo] = useState<{ categoria?: Categoria } | null>(null)
  const [paraEliminar, setParaEliminar] = useState<Categoria | null>(null)

  const categorias = useCategorias(eliminadas)
  const eliminar = useEliminarCategoria()
  const reactivar = useRegistrarCategoria()

  function confirmarEliminar() {
    if (!paraEliminar) return
    const categoria = paraEliminar
    eliminar.mutate(categoria.id, {
      onSuccess: () => toast.success(`Se eliminó la categoría ${categoria.nombre}`),
      onError: (e) => toast.error(leerErrorApi(e).mensaje),
    })
  }

  function reactivarCategoria(categoria: Categoria) {
    reactivar.mutate(
      {
        nombre: categoria.nombre,
        descripcion: categoria.descripcion ?? '',
        colorIdentificador: categoria.colorIdentificador,
      },
      {
        onSuccess: () => toast.success(`Se reactivó la categoría ${categoria.nombre}`),
        onError: (e) => toast.error(leerErrorApi(e).mensaje),
      },
    )
  }

  const visibles = categorias.data && filtrarCategorias(categorias.data, texto)
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <InputGroup className="lg:max-w-xs">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label="Buscar categorías"
            placeholder="Nombre o descripción"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
        </InputGroup>
        <ToggleGroup
          type="single"
          variant="outline"
          aria-label="Estado"
          value={eliminadas ? 'eliminadas' : 'activas'}
          onValueChange={(v) => v && setEliminadas(v === 'eliminadas')}
        >
          <ToggleGroupItem value="activas" className="px-3">
            Activas
          </ToggleGroupItem>
          <ToggleGroupItem value="eliminadas" className="px-3">
            Eliminadas
          </ToggleGroupItem>
        </ToggleGroup>
        <Button className="lg:ml-auto" onClick={() => setDialogo({})}>
          <PlusIcon data-icon="inline-start" />
          Nueva categoría
        </Button>
      </div>

      {categorias.isError ? (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            {leerErrorApi(categorias.error).mensaje}
            <Button variant="outline" size="sm" onClick={() => categorias.refetch()}>
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      ) : !visibles ? (
        <Skeleton className="h-72 rounded-xl" aria-busy="true" />
      ) : visibles.length === 0 ? (
        <SinCategorias eliminadas={eliminadas} conBusqueda={texto.trim() !== ''} />
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Categoría</TableHead>
                <TableHead className="hidden md:table-cell">Descripción</TableHead>
                <TableHead className="hidden sm:table-cell">Color</TableHead>
                <TableHead className="w-12">
                  <span className="sr-only">Acciones</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody aria-busy={categorias.isFetching}>
              {visibles.map((categoria) => (
                <Fila
                  key={categoria.id}
                  categoria={categoria}
                  alEditar={() => setDialogo({ categoria })}
                  alEliminar={() => setParaEliminar(categoria)}
                  alReactivar={() => reactivarCategoria(categoria)}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {visibles && visibles.length > 0 && (
        <p className="text-sm text-muted-foreground">
          {visibles.length === 1 ? '1 categoría' : `${visibles.length} categorías`}
        </p>
      )}

      <CategoriaDialog
        key={dialogo?.categoria?.id ?? 'nueva'}
        open={dialogo !== null}
        onOpenChange={(abierto) => !abierto && setDialogo(null)}
        categoria={dialogo?.categoria}
      />
      <AlertDialog
        open={paraEliminar !== null}
        onOpenChange={(abierto) => !abierto && setParaEliminar(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar la categoría {paraEliminar?.nombre}?</AlertDialogTitle>
            <AlertDialogDescription>
              Ya no se podrá elegir para eventos nuevos. Puedes reactivarla después desde
              "Eliminadas".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmarEliminar}>
              Sí, eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

interface FilaProps {
  categoria: Categoria
  alEditar: () => void
  alEliminar: () => void
  alReactivar: () => void
}

function Fila({ categoria, alEditar, alEliminar, alReactivar }: FilaProps) {
  const activa = categoria.estatus !== 0
  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="size-3 shrink-0 rounded-full ring-1 ring-border"
            style={{ backgroundColor: categoria.colorIdentificador }}
          />
          <span className="font-medium">{categoria.nombre}</span>
        </div>
      </TableCell>
      <TableCell className="hidden max-w-md truncate text-muted-foreground md:table-cell">
        {categoria.descripcion || 'Sin descripción'}
      </TableCell>
      <TableCell className="hidden font-mono text-xs sm:table-cell">
        {categoria.colorIdentificador}
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Acciones de ${categoria.nombre}`}>
              <MoreHorizontalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {activa ? (
              <>
                <DropdownMenuItem onSelect={alEditar}>Editar</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={alEliminar}>
                  Eliminar
                </DropdownMenuItem>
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

function SinCategorias({ eliminadas, conBusqueda }: { eliminadas: boolean; conBusqueda: boolean }) {
  const titulo = conBusqueda
    ? 'Ninguna categoría coincide con la búsqueda'
    : eliminadas
      ? 'No hay categorías eliminadas'
      : 'Aún no hay categorías'
  const detalle = conBusqueda
    ? 'Prueba con otro nombre.'
    : eliminadas
      ? 'Las categorías que elimines aparecerán aquí para reactivarlas.'
      : 'Crea la primera con "Nueva categoría".'
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <TagsIcon />
        </EmptyMedia>
        <EmptyTitle>{titulo}</EmptyTitle>
        <EmptyDescription>{detalle}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
