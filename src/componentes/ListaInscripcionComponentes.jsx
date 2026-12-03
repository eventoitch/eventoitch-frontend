import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  listInscripciones,
  deleteInscripcion,
  updateInscripcion,
  buscarPorEstado,
  buscarPorNombreEstudiante,
  buscarPorNombreEvento,
} from "@/services/InscripcionService"
import { mensajeError } from "@/lib/errores"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"

const ESTADOS = [
  { valor: "TODOS", etiqueta: "Todas" },
  { valor: "INSCRITO", etiqueta: "Inscritos" },
  { valor: "EN_LISTA_ESPERA", etiqueta: "En lista de espera" },
  { valor: "CANCELADO", etiqueta: "Canceladas" },
]

function BadgeEstado({ estado }) {
  if (estado === "INSCRITO") return <Badge>Inscrito</Badge>
  if (estado === "EN_LISTA_ESPERA") return <Badge variant="secondary">En lista de espera</Badge>
  if (estado === "CANCELADO") return <Badge variant="destructive">Cancelado</Badge>
  return <Badge variant="outline">{estado ?? "—"}</Badge>
}

function formatearFecha(fecha) {
  if (!fecha) return "—"
  return new Date(fecha).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" })
}

export const ListaInscripcionComponentes = () => {
  const [inscripciones, setInscripciones] = useState([])
  const [filtroEstado, setFiltroEstado] = useState("TODOS")
  const [busqueda, setBusqueda] = useState("")
  const [tipoBusqueda, setTipoBusqueda] = useState("estudiante")
  const [error, setError] = useState("")
  const navigate = useNavigate()

  useEffect(() => {
    cargar(filtroEstado)
  }, [filtroEstado])

  function mostrar(peticion) {
    peticion
      .then((response) => {
        const data = response.data
        setInscripciones(Array.isArray(data) ? data : data.content ?? [])
        setError("")
      })
      .catch((err) => {
        console.error(err)
        setInscripciones([])
        setError(mensajeError(err))
      })
  }

  function cargar(estado) {
    mostrar(estado === "TODOS" ? listInscripciones() : buscarPorEstado(estado))
  }

  function buscar(e) {
    e.preventDefault()
    const texto = busqueda.trim()
    if (!texto) {
      cargar(filtroEstado)
      return
    }
    mostrar(
      tipoBusqueda === "estudiante"
        ? buscarPorNombreEstudiante(texto)
        : buscarPorNombreEvento(texto)
    )
  }

  function limpiar() {
    setBusqueda("")
    if (filtroEstado === "TODOS") cargar("TODOS")
    else setFiltroEstado("TODOS")
  }

  function nuevaInscripcion() {
    navigate("/inscripcion-add")
  }

  function cancelarInscripcion(id) {
    if (!window.confirm("¿Cancelar esta inscripción?")) return
    deleteInscripcion(id)
      .then(() => cargar(filtroEstado))
      .catch((err) => setError(mensajeError(err)))
  }

  function confirmarInscripcion(inscripcion) {
    updateInscripcion(inscripcion.id, { ...inscripcion, estado: "INSCRITO" })
      .then(() => cargar(filtroEstado))
      .catch((err) => setError(mensajeError(err)))
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Lista de Inscripciones</h1>
        <Button onClick={nuevaInscripcion}>Nueva inscripción</Button>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {ESTADOS.map((e) => (
          <Button
            key={e.valor}
            size="sm"
            variant={filtroEstado === e.valor ? "default" : "outline"}
            onClick={() => setFiltroEstado(e.valor)}
          >
            {e.etiqueta}
          </Button>
        ))}
      </div>

      <form onSubmit={buscar} className="mb-4 flex flex-wrap gap-2">
        <select
          value={tipoBusqueda}
          onChange={(e) => setTipoBusqueda(e.target.value)}
          className="h-9 rounded-md border bg-background px-3 text-sm"
        >
          <option value="estudiante">Nombre del estudiante</option>
          <option value="evento">Título del evento</option>
        </select>
        <Input
          className="max-w-xs"
          placeholder="Buscar..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <Button type="submit">Buscar</Button>
        <Button type="button" variant="outline" onClick={limpiar}>
          Limpiar
        </Button>
      </form>

      {error && <p className="mb-4 text-sm text-destructive">{error}</p>}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Id</TableHead>
            <TableHead>Id evento</TableHead>
            <TableHead>Id estudiante</TableHead>
            <TableHead>Fecha de inscripción</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {inscripciones.map((inscripcion) => (
            <TableRow key={inscripcion.id}>
              <TableCell>{inscripcion.id}</TableCell>
              <TableCell>{inscripcion.eventoId}</TableCell>
              <TableCell>{inscripcion.estudianteId}</TableCell>
              <TableCell>{formatearFecha(inscripcion.fechaInscripcion)}</TableCell>
              <TableCell>
                <BadgeEstado estado={inscripcion.estado} />
              </TableCell>
              <TableCell className="space-x-2 text-right">
                {inscripcion.estado === "EN_LISTA_ESPERA" && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => confirmarInscripcion(inscripcion)}
                  >
                    Confirmar
                  </Button>
                )}
                {inscripcion.estado !== "CANCELADO" && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => cancelarInscripcion(inscripcion.id)}
                  >
                    Cancelar
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {inscripciones.length === 0 && !error && (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          No hay inscripciones para mostrar.
        </p>
      )}
    </div>
  )
}

export default ListaInscripcionComponentes