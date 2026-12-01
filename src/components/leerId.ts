/** Id positivo tomado de la URL, o undefined. */
export const leerId = (valor: string | null) => {
  const id = Number(valor)
  return Number.isInteger(id) && id > 0 ? id : undefined
}
