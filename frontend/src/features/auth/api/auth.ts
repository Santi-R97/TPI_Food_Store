import { axiosInstance } from '../../../shared/api/axiosInstance'

import type {
  AuthMessage,
  LoginCredentials,
  RegisterData,
  UsuarioPublic,
} from '../types/auth'


// ---------------------------------------------
// INICIAR SESIÓN
// ---------------------------------------------

export async function loginRequest(
  credentials: LoginCredentials
): Promise<AuthMessage> {
  const formData = new URLSearchParams()

  formData.set('username', credentials.username)
  formData.set('password', credentials.password)

  const response = await axiosInstance.post<AuthMessage>(
    '/auth/token',
    formData,
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    }
  )

  return response.data
}


// ---------------------------------------------
// REGISTRAR USUARIO
// ---------------------------------------------

export async function registerRequest(
  data: RegisterData
): Promise<UsuarioPublic> {
  const response = await axiosInstance.post<UsuarioPublic>(
    '/auth/register',
    data
  )

  return response.data
}


// ---------------------------------------------
// CONSULTAR USUARIO AUTENTICADO
// ---------------------------------------------

export async function getCurrentUser(): Promise<UsuarioPublic> {
  const response = await axiosInstance.get<UsuarioPublic>(
    '/auth/me'
  )

  return response.data
}


// ---------------------------------------------
// CERRAR SESIÓN
// ---------------------------------------------

export async function logoutRequest(): Promise<AuthMessage> {
  const response = await axiosInstance.post<AuthMessage>(
    '/auth/logout'
  )

  return response.data
}