import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  listConstancias,
  deleteConstancia,
  getConstanciaPorFolio,
  getConstanciasPorEstudiante,
  getConstanciasPorEvento,
  verPdf,
  descargarPdf,
} from "@/services/ConstanciaService"
import { mensajeError } from "@/lib/errores"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"

function formatearFecha(fecha) {
  if (!fecha) return "—"
  return new Date(fecha).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" })
}

function formatearPorcentaje(valor) {
  if (valor === null || valor === undefined) return "—"
  return `${Math.round(Number(valor))}%`
}

export const ListaConstanciaComponentes = () => {
  const [constancias, setConstancias] = useState([])
  const [busqueda, setBusqueda] = useState("")
  const [tipoBusqueda, setTipoBusqueda] = useState("folio")
  const [error, setError] = useState("")
  const navigate = useNavigate()

  useEffect(() => {
    obtenerConstancias()
  }, [])

  function mostrar(peticion) {
    peticion
      .then((response) => {
        const data = response.data
        // La busqueda por folio devuelve un solo objeto, las demas una lista
        setConstancias(Array.isArray(data) ? data : data?.content ?? [data])
        setError("")
      })
      .catch((err) => {
        console.error(err)
        setConstancias([])
        setError(mensajeError(err))
      })
  }

  function obtenerConstancias() {
    mostrar(listConstancias())
  }

  function buscar(e) {
    e.preventDefault()
    const texto = busqueda.trim()
    if (!texto) {
      obtenerConstancias()
      return
    }
    if (tipoBusqueda === "folio") {
      mostrar(getConstanciaPorFolio(texto))
      return
    }
    if (!Number.isInteger(Number(texto)) || Number(texto) <= 0) {
      setError("Ingresa un id válido (número positivo).")
      return
    }
    mostrar(
      tipoBusqueda === "estudiante"
        ? getConstanciasPorEstudiante(texto)
        : getConstanciasPorEvento(texto)
    )
  }

  function limpiar() {
    setBusqueda("")
    obtenerConstancias()
  }

  function nuevaConstancia() {
    navigate("/constancia-add")
  }

  function abrirPdf(id) {
    verPdf(id).catch((err) => setError(mensajeError(err)))
  }

  function bajarPdf(id) {
    descargarPdf(id).catch((err) => setError(mensajeError(err)))
  }

  function revocarConstancia(id) {
    if (!window.confirm("¿Revocar esta constancia?")) return
    deleteConstancia(id)
      .then(() => obtenerConstancias())
      .catch((err) => setError(mensajeError(err)))
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Lista de Constancias</h1>
        <Button onClick={nuevaConstancia}>Generar constancia</Button>
      </div>

      <form onSubmit={buscar} className="mb-4 flex flex-wrap gap-2">
        <select
          value={tipoBusqueda}
          onChange={(e) => setTipoBusqueda(e.target.value)}
          className="h-9 rounded-md border bg-background px-3 text-sm"
        >
          <option value="folio">Folio</option>
          <option value="estudiante">Id del estudiante</option>
          <option value="evento">Id del evento</option>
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
            <TableHead>Folio</TableHead>
            <TableHead>Id estudiante</TableHead>
            <TableHead>Id evento</TableHead>
            <TableHead>Emisión</TableHead>
            <TableHead>Asistencia</TableHead>
            <TableHead>Plantilla</TableHead>
            <TableHead>Estatus</TableHead>
            <TableHead className="text-right">Acción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {constancias.map((constancia) => (
            <TableRow key={constancia.id}>
              <TableCell>{constancia.id}</TableCell>
              <TableCell className="font-mono text-xs">{constancia.folioUnico}</TableCell>
              <TableCell>{constancia.estudianteId}</TableCell>
              <TableCell>{constancia.eventoId}</TableCell>
              <TableCell>{formatearFecha(constancia.fechaEmision)}</TableCell>
              <TableCell>{formatearPorcentaje(constancia.porcentajeAsistencia)}</TableCell>
              <TableCell>{constancia.plantillaUsada ?? "—"}</TableCell>
              <TableCell>
                {Number(constancia.estatus) === 0 ? (
                  <Badge variant="outline">Revocada</Badge>
                ) : (
                  <Badge>Vigente</Badge>
                )}
              </TableCell>
              <TableCell className="space-x-2 text-right">
                <Button variant="outline" size="sm" onClick={() => abrirPdf(constancia.id)}>
                  Ver PDF
                </Button>
                <Button variant="outline" size="sm" onClick={() => bajarPdf(constancia.id)}>
                  Descargar
                </Button>
                {Number(constancia.estatus) !== 0 && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => revocarConstancia(constancia.id)}
                  >
                    Revocar
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {constancias.length === 0 && !error && (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          No hay constancias para mostrar.
        </p>
      )}
    </div>
  )
}

export default ListaConstanciaComponentes