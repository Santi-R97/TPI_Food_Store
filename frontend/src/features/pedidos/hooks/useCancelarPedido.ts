import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'

import { cancelarPedido } from '../api/pedidos'


export function useCancelarPedido() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: cancelarPedido,

    onSuccess: async () => {
      // Actualizar pedidos y sus detalles.
      await queryClient.invalidateQueries({
        queryKey: ['pedidos'],
      })

      // El stock se restituye al cancelar.
      await queryClient.invalidateQueries({
        queryKey: ['productos'],
      })

      // Actualizar el resumen administrativo.
      await queryClient.invalidateQueries({
        queryKey: ['resumen-pedidos'],
      })
    },
  })
}