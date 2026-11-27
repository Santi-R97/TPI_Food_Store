import { axiosInstance } from '../../../shared/api/axiosInstance'

import type {
  UsuarioPublic,
} from '../../auth/types/auth'


// ---------------------------------------------
// LISTAR TODOS LOS USUARIOS
// ---------------------------------------------

export async function obtenerUsuarios(): Promise<UsuarioPublic[]> {
  const response = await axiosInstance.get<UsuarioPublic[]>(
    '/admin/usuarios'
  )

  return response.data
}


// ---------------------------------------------
// ACTIVAR UN USUARIO
// ---------------------------------------------

export async function activarUsuario(
  usuarioId: number
): Promise<UsuarioPublic> {
  const response = await axiosInstance.post<UsuarioPublic>(
    `/admin/usuarios/${usuarioId}/activar`
  )

  return response.data
}


// ---------------------------------------------
// DESACTIVAR UN USUARIO
// ---------------------------------------------

export async function desactivarUsuario(
  usuarioId: number
): Promise<UsuarioPublic> {
  const response = await axiosInstance.post<UsuarioPublic>(
    `/admin/usuarios/${usuarioId}/desactivar`
  )

  return response.data
}