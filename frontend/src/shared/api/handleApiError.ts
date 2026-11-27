import axios from 'axios'

interface ApiErrorBody {
  detail?: unknown
}

export function handleApiError(
  error: unknown
): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) {
      return 'No se pudo conectar con el servidor.'
    }

    const detail = error.response.data?.detail

    if (typeof detail === 'string') {
      return detail
    }

    if (Array.isArray(detail)) {
      const mensajes = detail
        .map((item: unknown) => {
          if (
            typeof item === 'object' &&
            item !== null &&
            'msg' in item &&
            typeof item.msg === 'string'
          ) {
            return item.msg
          }

          return 'Datos inválidos'
        })

      return mensajes.join(', ')
    }

    if (error.response.status === 401) {
      return 'Usuario o contraseña incorrectos.'
    }

    if (error.response.status === 403) {
      return 'No tenés permisos para esta operación.'
    }

    return 'Ocurrió un error al procesar la solicitud.'
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Ocurrió un error inesperado.'
}