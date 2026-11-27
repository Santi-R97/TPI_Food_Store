import { useQuery } from '@tanstack/react-query'

import {
  obtenerPedidos,
  obtenerPedidoPorId,
} from '../api/pedidos'


// ---------------------------------------------
// CONSULTAR LISTADO DE PEDIDOS
// ---------------------------------------------

export function usePedidos(
  skip: number = 0,
  limit: number = 10
) {
  return useQuery({
    queryKey: ['pedidos', 'listado', skip, limit],
    queryFn: () =>
      obtenerPedidos({
        skip,
        limit,
      }),
  })
}


// ---------------------------------------------
// CONSULTAR DETALLE DE UN PEDIDO
// ---------------------------------------------

export function usePedidoDetalle(
  pedidoId: number | null
) {
  return useQuery({
    queryKey: ['pedidos', 'detalle', pedidoId],

    queryFn: () => {
      if (pedidoId === null) {
        throw new Error(
          'No se seleccionó ningún pedido'
        )
      }

      return obtenerPedidoPorId(pedidoId)
    },

    enabled: pedidoId !== null,
  })
}