import { useIsFetching, useIsMutating } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Spinner } from '@/shared/ui/spinner'

const ESPERA_MS = 3000

/** Los servidores gratuitos se duermen: si algo tarda, se explica en vez de dejar la pantalla gris. */
export function AvisoDeEspera() {
  const ocupado = useIsFetching() + useIsMutating() > 0
  return ocupado ? <Aviso /> : null
}

function Aviso() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const espera = setTimeout(() => setVisible(true), ESPERA_MS)
    return () => clearTimeout(espera)
  }, [])
  if (!visible) return null
  return (
    <p
      role="status"
      className="fixed bottom-20 left-1/2 z-30 flex w-max max-w-[90vw] -translate-x-1/2 items-center gap-2 rounded-full border bg-popover px-4 py-2 text-sm shadow-lg md:bottom-6"
    >
      <Spinner />
      Despertando el servidor, puede tardar un minuto…
    </p>
  )
}
