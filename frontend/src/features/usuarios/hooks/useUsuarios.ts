import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  activarUsuario,
  desactivarUsuario,
  obtenerUsuarios,
} from '../api/usuarios'


// ---------------------------------------------
// CONSULTAR TODOS LOS USUARIOS
// ---------------------------------------------

export function useUsuarios() {
  return useQuery({
    queryKey: ['usuarios'],
    queryFn: obtenerUsuarios,
  })
}


// ---------------------------------------------
// ACTIVAR CUENTA
// ---------------------------------------------

export function useActivarUsuario() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (usuarioId: number) =>
      activarUsuario(usuarioId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['usuarios'],
      })
    },
  })
}


// ---------------------------------------------
// DESACTIVAR CUENTA
// ---------------------------------------------

export function useDesactivarUsuario() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (usuarioId: number) =>
      desactivarUsuario(usuarioId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['usuarios'],
      })
    },
  })
}