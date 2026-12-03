import { useState, type FormEvent } from 'react'
import { enteroPositivo } from '../features/schemaComun'
import { Campo } from './Campo'
import { boton } from './estilos'

interface Props {
  etiqueta: string
  valor: number | undefined
  onConsultar: (id: number) => void
}

/** Formulario de un solo campo para elegir que evento o estudiante consultar. */
export function ConsultaPorId({ etiqueta, valor, onConsultar }: Props) {
  const [error, setError] = useState<string>()

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const resultado = enteroPositivo.safeParse(String(new FormData(e.currentTarget).get('id')))
    setError(resultado.error?.issues[0].message)
    if (resultado.success) onConsultar(resultado.data)
  }

  return (
    <form noValidate role="search" className="flex items-start gap-3" onSubmit={enviar}>
      <Campo
        key={valor}
        etiqueta={etiqueta}
        name="id"
        inputMode="numeric"
        defaultValue={valor}
        error={error}
      />
      <button type="submit" className={`${boton} mt-[1.375rem]`}>
        Consultar
      </button>
    </form>
  )
}
