/** El servidor manda LocalTime como HH:mm:ss; en pantalla basta HH:mm. */
export const hora = (valor: string) => valor.slice(0, 5)

export const rangoFechas = (inicio: string, fin: string | null) =>
  fin && fin !== inicio ? `${inicio} a ${fin}` : inicio
