import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  cambiarEstadoPedido,
  obtenerPedidos,
} from '../api/pedidos'

import type { EstadoPedido } from '../types/pedidos'


// ---------------------------------------------
// LISTAR PEDIDOS PARA ADMINISTRACIÓN
// ---------------------------------------------

export function useAdminPedidos(
  skip: number = 0,
  limit: number = 10,
  estado?: EstadoPedido
) {
  return useQuery({
    queryKey: ['pedidos', 'admin', skip, limit, estado],
    queryFn: () =>
      obtenerPedidos({
        skip,
        limit,
        estado,
      }),
  })
}


// ---------------------------------------------
// CAMBIAR ESTADO DEL PEDIDO
// ---------------------------------------------

interface CambiarEstadoDatos {
  pedidoId: number
  estado: EstadoPedido
}


export function useCambiarEstadoPedido() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      pedidoId,
      estado,
    }: CambiarEstadoDatos) =>
      cambiarEstadoPedido(pedidoId, estado),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['pedidos'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['productos'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['resumen-pedidos'],
        }),
      ])
    },
  })
}