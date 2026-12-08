import { SearchIcon } from 'lucide-react'
import { useState } from 'react'
import { useSesion } from '@/features/auth'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs'
import { AsistenciaDeEstudiante } from '../components/asistencia-de-estudiante'
import { AsistenciaDeEvento } from '../components/asistencia-de-evento'
import { EventosDeHoy } from '../components/eventos-de-hoy'

/** Asistencia: organizador y administrador registran; el docente solo consulta. */
export function AsistenciaPage() {
  const registra = useSesion()?.rol !== 'DOCENTE'
  return (
    <Tabs defaultValue={registra ? 'hoy' : 'evento'} className="gap-4">
      <TabsList>
        {registra && <TabsTrigger value="hoy">Hoy</TabsTrigger>}
        <TabsTrigger value="evento">Por evento</TabsTrigger>
        <TabsTrigger value="alumno">Por alumno</TabsTrigger>
      </TabsList>
      {registra && (
        <TabsContent value="hoy">
          <EventosDeHoy />
        </TabsContent>
      )}
      <TabsContent value="evento">
        <AsistenciaDeEvento />
      </TabsContent>
      <TabsContent value="alumno">
        <PorAlumno />
      </TabsContent>
    </Tabs>
  )
}

function PorAlumno() {
  const [texto, setTexto] = useState('')
  const [id, setId] = useState(0)
  return (
    <div className="flex flex-col gap-4">
      <form
        className="flex gap-2 sm:max-w-sm"
        onSubmit={(e) => {
          e.preventDefault()
          setId(Number(texto))
        }}
      >
        <Input
          aria-label="Id del estudiante"
          placeholder="Id del estudiante"
          inputMode="numeric"
          value={texto}
          onChange={(e) => setTexto(e.target.value.replace(/\D/g, ''))}
        />
        <Button type="submit" disabled={!Number(texto)}>
          <SearchIcon data-icon="inline-start" />
          Consultar
        </Button>
      </form>
      {id > 0 ? (
        <AsistenciaDeEstudiante estudianteId={id} />
      ) : (
        <p className="text-sm text-muted-foreground">
          Escribe el id del estudiante para ver su avance en cada evento.
        </p>
      )}
    </div>
  )
}
