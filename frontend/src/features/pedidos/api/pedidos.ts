import { axiosInstance } from '../../../shared/api/axiosInstance'

import type {
  Pedido,
  PedidoCreate,
  PedidosPaginados,
  EstadoPedido,
  ResumenPedidos,
} from '../types/pedidos'


// ---------------------------------------------
// CREAR UN PEDIDO
// ---------------------------------------------

export async function crearPedido(
  datos: PedidoCreate
): Promise<Pedido> {
  const response = await axiosInstance.post<Pedido>(
    '/pedidos',
    datos
  )

  return response.data
}


// ---------------------------------------------
// LISTAR PEDIDOS
// ---------------------------------------------

export async function obtenerPedidos(
  filtros: {
    skip?: number
    limit?: number
    estado?: EstadoPedido
  } = {}
): Promise<PedidosPaginados> {
  const response = await axiosInstance.get<PedidosPaginados>(
    '/pedidos',
    {
      params: filtros,
    }
  )

  return response.data
}


// ---------------------------------------------
// OBTENER DETALLE DE UN PEDIDO
// ---------------------------------------------

export async function obtenerPedidoPorId(
  pedidoId: number
): Promise<Pedido> {
  const response = await axiosInstance.get<Pedido>(
    `/pedidos/${pedidoId}`
  )

  return response.data
}


// ---------------------------------------------
// CANCELAR PEDIDO PROPIO
// ---------------------------------------------

export async function cancelarPedido(
  pedidoId: number
): Promise<Pedido> {
  const response = await axiosInstance.patch<Pedido>(
    `/pedidos/${pedidoId}/cancelar`
  )

  return response.data
}


// ---------------------------------------------
// CAMBIAR ESTADO COMO ADMINISTRADOR
// ---------------------------------------------

export async function cambiarEstadoPedido(
  pedidoId: number,
  estado: EstadoPedido
): Promise<Pedido> {
  const response = await axiosInstance.patch<Pedido>(
    `/pedidos/${pedidoId}/estado`,
    { estado }
  )

  return response.data
}


// ---------------------------------------------
// OBTENER RESUMEN ADMINISTRATIVO
// ---------------------------------------------

export async function obtenerResumenPedidos(): Promise<ResumenPedidos> {
  const response = await axiosInstance.get<ResumenPedidos>(
    '/pedidos/resumen'
  )

  return response.data
}