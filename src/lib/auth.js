// src/lib/auth.js
// Agrega el token JWT a TODAS las peticiones de axios y maneja el 401.
// Se importa una sola vez en main.jsx; los services no se tocan.
import axios from "axios"

const CLAVE = "token"

export const getToken = () => localStorage.getItem(CLAVE)
export const setToken = (token) => localStorage.setItem(CLAVE, token)
export const logout = () => localStorage.removeItem(CLAVE)
export const estaLogueado = () => !!getToken()

// Antes de cada peticion: si hay token, se manda en el encabezado Authorization
axios.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token.trim()}`
  return config
})

// Despues de cada respuesta: si el backend dice 401, el token ya no sirve
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("401: el backend rechazo el token", getToken() ? "(si se envio)" : "(NO habia token guardado)")
      // Cuando tengan login, descomenta para borrar el token vencido:
      // logout()
      // Cuando tengan pantalla de login, descomenta esto:
      // window.location.href = "/login"
    }
    return Promise.reject(error)
  }
)
