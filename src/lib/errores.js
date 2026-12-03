export function mensajeError(err) {
  const data = err.response?.data
  if (!data) return "No se pudo conectar con el microservicio."
  if (typeof data === "string") return data
  if (data.message) return data.message
  return Object.values(data).join(". ")
}