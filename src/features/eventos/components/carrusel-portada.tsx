import Autoplay from 'embla-carousel-autoplay'
import Fade from 'embla-carousel-fade'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/shared/ui/button'
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/shared/ui/carousel'
import { IMAGENES_PORTADA } from '../lib/imagenes-portada'

const PAUSA_MS = 2500

const prefiereMenosMovimiento = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

/**
 * Fondo de la portada: carrusel de shadcn (Embla) que cambia de imagen con desvanecido cada 2.5 s y
 * se detiene mientras el cursor esta encima. Con "reducir movimiento" no avanza solo. Los controles
 * son propios para tenerlos en espanol (los de shadcn traen texto en ingles).
 */
export function CarruselPortada() {
  const [api, setApi] = useState<CarouselApi>()
  const [actual, setActual] = useState(0)
  const plugins = useMemo(
    () => [
      Fade(),
      ...(prefiereMenosMovimiento()
        ? []
        : [Autoplay({ delay: PAUSA_MS, stopOnMouseEnter: true, stopOnInteraction: false })]),
    ],
    [],
  )

  useEffect(() => {
    if (!api) return
    const alSeleccionar = () => setActual(api.selectedScrollSnap())
    api.on('select', alSeleccionar)
    return () => {
      api.off('select', alSeleccionar)
    }
  }, [api])

  const total = IMAGENES_PORTADA.length
  return (
    <>
      <Carousel
        setApi={setApi}
        opts={{ loop: true }}
        plugins={plugins}
        aria-label="Imágenes de eventos"
        className="absolute inset-0 -z-10 [&_[data-slot=carousel-content]]:h-full"
      >
        <CarouselContent className="ml-0 h-full">
          {IMAGENES_PORTADA.map((imagen, indice) => (
            <CarouselItem key={imagen.src} className="h-full pl-0">
              <img
                src={imagen.src}
                alt={imagen.alt}
                loading={indice === 0 ? 'eager' : 'lazy'}
                className="size-full object-cover"
                style={{ objectPosition: imagen.foco }}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      <div className="absolute top-4 right-4 flex items-center gap-1 rounded-full bg-black/35 p-1 backdrop-blur-sm">
        <Button
          variant="ghost"
          size="icon-xs"
          className="hidden rounded-full text-white hover:bg-white/20 hover:text-white sm:inline-flex"
          aria-label="Imagen anterior"
          onClick={() => api?.scrollPrev()}
        >
          <ChevronLeftIcon />
        </Button>
        {IMAGENES_PORTADA.map((imagen, indice) => (
          <button
            key={imagen.src}
            type="button"
            aria-label={`Ver imagen ${indice + 1} de ${total}`}
            aria-current={indice === actual}
            onClick={() => api?.scrollTo(indice)}
            className="group/punto flex h-6 items-center px-1 outline-none"
          >
            <span className="block size-1.5 rounded-full bg-white/45 transition-all group-hover/punto:bg-white/75 group-focus-visible/punto:ring-2 group-focus-visible/punto:ring-white group-aria-[current=true]/punto:w-4 group-aria-[current=true]/punto:bg-white" />
          </button>
        ))}
        <Button
          variant="ghost"
          size="icon-xs"
          className="hidden rounded-full text-white hover:bg-white/20 hover:text-white sm:inline-flex"
          aria-label="Imagen siguiente"
          onClick={() => api?.scrollNext()}
        >
          <ChevronRightIcon />
        </Button>
      </div>
    </>
  )
}
