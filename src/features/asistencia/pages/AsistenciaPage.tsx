import { SearchIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs'
import { AsistenciaDeEstudiante } from '../components/asistencia-de-estudiante'
import { AsistenciaDeEvento } from '../components/asistencia-de-evento'
import { EventosDeHoy } from '../components/eventos-de-hoy'

/** Asistencia (docente, organizador y administrador): registro del dia y consultas. */
export function AsistenciaPage() {
  return (
    <Tabs defaultValue="hoy" className="gap-4">
      <TabsList>
        <TabsTrigger value="hoy">Hoy</TabsTrigger>
        <TabsTrigger value="evento">Por evento</TabsTrigger>
        <TabsTrigger value="alumno">Por alumno</TabsTrigger>
      </TabsList>
      <TabsContent value="hoy">
        <EventosDeHoy />
      </TabsContent>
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
      {id > 0 && <AsistenciaDeEstudiante estudianteId={id} />}
    </div>
  )
}
