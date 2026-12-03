import { buttonVariants } from '@/components/ui/button'

/** Clases de boton shadcn para enlaces o elementos que no son <Button>. */
export const boton = buttonVariants()
export const botonSecundario = buttonVariants({ variant: 'outline' })
export const enlace = 'font-medium text-primary underline-offset-4 hover:underline'
