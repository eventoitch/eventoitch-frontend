import { useEffect, useState } from 'react'

/** Devuelve `valor` cuando deja de cambiar por `ms` milisegundos (por ejemplo, al terminar de escribir). */
export function useRetardado<T>(valor: T, ms = 300): T {
  const [retardado, setRetardado] = useState(valor)
  useEffect(() => {
    const temporizador = setTimeout(() => setRetardado(valor), ms)
    return () => clearTimeout(temporizador)
  }, [valor, ms])
  return retardado
}
