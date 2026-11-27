import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'

import { crearPedido } from '../api/pedidos'


export function useCrearPedido() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: crearPedido,

    onSuccess: async () => {
      // El stock pudo cambiar después de la compra.
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['productos'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['pedidos'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['resumen-pedidos'],
        }),
      ])
    },
  })
}