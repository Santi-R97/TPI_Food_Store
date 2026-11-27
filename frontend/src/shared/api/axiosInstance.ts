import axios from 'axios'

const API_URL =
  import.meta.env.VITE_API_URL ??
  'http://localhost:8000/api/v1'

export const axiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
  },
})

// Permite que el store se encargue de cerrar
// la sesión sin generar importaciones circulares.
let onSessionExpired: (() => void) | null = null

export function setSessionExpiredHandler(
  handler: () => void
): void {
  onSessionExpired = handler
}

axiosInstance.interceptors.response.use(
  (response) => response,

  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status
      const url = error.config?.url ?? ''

      const esLogin = url.includes('/auth/token')
      const esConsultaSesion = url.includes('/auth/me')

      const detail: unknown = error.response?.data?.detail

      const cuentaDesactivada =
        status === 400 &&
        detail === 'Cuenta de usuario desactivada'

      const sesionVencida =
        status === 401 &&
        !esLogin &&
        !esConsultaSesion

      if (cuentaDesactivada || sesionVencida) {
        onSessionExpired?.()
      }
    }

    return Promise.reject(error)
  }
)