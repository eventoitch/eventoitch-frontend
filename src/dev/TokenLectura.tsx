import { KeyRound } from 'lucide-react'
import { useState, useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { tokenStore } from '../auth/tokenStore'

/** Caja para pegar un access token (JWT). Solo en memoria: se pierde al recargar la pagina. */
export function TokenLectura() {
  const activo = useSyncExternalStore(tokenStore.subscribe, tokenStore.get)
  const [texto, setTexto] = useState('')

  const usar = () => {
    // Acepta el token con o sin el prefijo "Bearer ".
    const limpio = texto.trim().replace(/^Bearer\s+/i, '')
    if (limpio) tokenStore.set(limpio)
    setTexto('')
  }

  return (
    <div className="ml-auto flex items-center gap-2">
      <KeyRound className="size-4 text-muted-foreground" aria-hidden />
      {activo ? (
        <>
          <span className="rounded-md bg-primary/10 px-2 py-1 text-xs font-medium">
            Token activo (…{activo.slice(-6)})
          </span>
          <Button size="sm" variant="outline" onClick={() => tokenStore.set(null)}>
            Quitar
          </Button>
        </>
      ) : (
        <>
          <Input
            type="password"
            aria-label="Access token"
            placeholder="Pega el access token"
            className="h-8 w-56"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && usar()}
          />
          <Button size="sm" onClick={usar} disabled={!texto.trim()}>
            Usar token
          </Button>
        </>
      )}
    </div>
  )
}
