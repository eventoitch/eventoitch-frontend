import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { crearInscripcion } from "@/services/InscripcionService"
import { mensajeError } from "@/lib/errores"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

function esIdValido(valor) {
  return Number.isInteger(Number(valor)) && Number(valor) > 0
}

export const InscripcionComponent = () => {
  const navegar = useNavigate()

  const [eventoId, setEventoId] = useState("")
  const [estudianteId, setEstudianteId] = useState("")
  const [errores, setErrores] = useState({ eventoId: "", estudianteId: "" })
  const [errorApi, setErrorApi] = useState("")
  const [guardando, setGuardando] = useState(false)

  function validaForm() {
    const newErrors = {
      eventoId: esIdValido(eventoId) ? "" : "Ingresa un id de evento válido (número positivo)",
      estudianteId: esIdValido(estudianteId)
        ? ""
        : "Ingresa un id de estudiante válido (número positivo)",
    }
    setErrores(newErrors)
    return Object.values(newErrors).every((e) => e === "")
  }

  const guardarInscripcion = (e) => {
    e.preventDefault()
    setErrorApi("")
    if (!validaForm()) return

    setGuardando(true)
    crearInscripcion({ eventoId: Number(eventoId), estudianteId: Number(estudianteId) })
      .then(() => navegar("/inscripciones"))
      .catch((err) => {
        console.error(err)
        setErrorApi(mensajeError(err))
      })
      .finally(() => setGuardando(false))
  }

  return (
    <div className="mx-auto max-w-lg">
      <Card>
        <CardHeader>
          <CardTitle>Nueva inscripción</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={guardarInscripcion} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="eventoId">Id del evento</Label>
              <Input
                id="eventoId"
                type="number"
                min="1"
                placeholder="Ej. 1"
                value={eventoId}
                onChange={(e) => setEventoId(e.target.value)}
              />
              {errores.eventoId && <p className="text-sm text-destructive">{errores.eventoId}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="estudianteId">Id del estudiante</Label>
              <Input
                id="estudianteId"
                type="number"
                min="1"
                placeholder="Ej. 1"
                value={estudianteId}
                onChange={(e) => setEstudianteId(e.target.value)}
              />
              {errores.estudianteId && (
                <p className="text-sm text-destructive">{errores.estudianteId}</p>
              )}
            </div>

            {errorApi && <p className="text-sm text-destructive">{errorApi}</p>}

            <div className="flex gap-2">
              <Button type="submit" className="flex-1" disabled={guardando}>
                {guardando ? "Guardando..." : "Inscribir"}
              </Button>
              <Button type="button" variant="outline" onClick={() => navegar("/inscripciones")}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default InscripcionComponent