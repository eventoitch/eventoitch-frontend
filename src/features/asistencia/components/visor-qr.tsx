import { CameraOffIcon, FlashlightIcon, FlashlightOffIcon, SwitchCameraIcon } from 'lucide-react'
import QrScanner from 'qr-scanner'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '@/shared/ui/button'

type Camara = { activa: boolean; conLinterna: boolean; linternaEncendida: boolean; varias: boolean }

/**
 * Camara trasera leyendo codigos QR de forma continua. `activo` en false deja de entregar lecturas sin
 * apagar la camara, para que el siguiente escaneo empiece al instante. `children` se pinta sobre el video.
 */
export function VisorQr({
  activo,
  alLeer,
  children,
}: {
  activo: boolean
  alLeer: (texto: string) => void
  children?: ReactNode
}) {
  const video = useRef<HTMLVideoElement>(null)
  const lector = useRef<QrScanner | null>(null)
  const entregar = useRef({ activo, alLeer })
  const [intento, setIntento] = useState(0)
  const [falla, setFalla] = useState(false)
  const [camara, setCamara] = useState<Camara | null>(null)
  const [trasera, setTrasera] = useState(true)

  useEffect(() => {
    entregar.current = { activo, alLeer }
  })

  useEffect(() => {
    if (!video.current) return
    const qr = new QrScanner(
      video.current,
      ({ data }) => {
        if (entregar.current.activo && data) entregar.current.alLeer(data)
      },
      { preferredCamera: 'environment', maxScansPerSecond: 8, returnDetailedScanResult: true },
    )
    lector.current = qr
    let vivo = true
    qr.start()
      .then(async () => {
        const [conLinterna, camaras] = await Promise.all([qr.hasFlash(), QrScanner.listCameras()])
        if (vivo) {
          setCamara({
            activa: true,
            conLinterna,
            linternaEncendida: false,
            varias: camaras.length > 1,
          })
        }
      })
      .catch(() => vivo && setFalla(true))
    return () => {
      vivo = false
      qr.destroy()
      lector.current = null
    }
  }, [intento])

  const alternarLinterna = async () => {
    const qr = lector.current
    if (!qr) return
    await qr.toggleFlash()
    setCamara((c) => c && { ...c, linternaEncendida: qr.isFlashOn() })
  }

  const cambiarCamara = async () => {
    const qr = lector.current
    if (!qr) return
    await qr.setCamera(trasera ? 'user' : 'environment')
    setTrasera(!trasera)
    const conLinterna = await qr.hasFlash()
    setCamara((c) => c && { ...c, conLinterna, linternaEncendida: false })
  }

  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-black">
      <video ref={video} className="size-full object-cover" muted playsInline aria-hidden />
      {falla ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-muted p-6 text-center">
          <CameraOffIcon className="size-8 text-muted-foreground" aria-hidden />
          <p className="font-medium">No se pudo abrir la cámara</p>
          <p className="max-w-xs text-sm text-muted-foreground">
            Permite el acceso a la cámara en tu navegador y vuelve a intentarlo.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setFalla(false)
              setIntento((n) => n + 1)
            }}
          >
            Reintentar
          </Button>
        </div>
      ) : (
        <>
          <Marco />
          {camara && (camara.conLinterna || camara.varias) && (
            <div className="absolute top-3 right-3 z-10 flex gap-2">
              {camara.conLinterna && (
                <Button
                  size="icon"
                  variant="secondary"
                  aria-pressed={camara.linternaEncendida}
                  aria-label={camara.linternaEncendida ? 'Apagar linterna' : 'Encender linterna'}
                  onClick={alternarLinterna}
                >
                  {camara.linternaEncendida ? <FlashlightOffIcon /> : <FlashlightIcon />}
                </Button>
              )}
              {camara.varias && (
                <Button
                  size="icon"
                  variant="secondary"
                  aria-label="Cambiar de cámara"
                  onClick={cambiarCamara}
                >
                  <SwitchCameraIcon />
                </Button>
              )}
            </div>
          )}
          {children}
        </>
      )}
    </div>
  )
}

/** Esquinas que marcan donde poner el codigo. */
function Marco() {
  const esquina = 'absolute size-10 border-white/90'
  return (
    <div className="pointer-events-none absolute inset-[18%]" aria-hidden>
      <span className={`${esquina} top-0 left-0 rounded-tl-xl border-t-4 border-l-4`} />
      <span className={`${esquina} top-0 right-0 rounded-tr-xl border-t-4 border-r-4`} />
      <span className={`${esquina} bottom-0 left-0 rounded-bl-xl border-b-4 border-l-4`} />
      <span className={`${esquina} right-0 bottom-0 rounded-br-xl border-r-4 border-b-4`} />
    </div>
  )
}
