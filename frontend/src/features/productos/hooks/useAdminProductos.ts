import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  actualizarProducto,
  actualizarStockProducto,
  crearProducto,
  desactivarProducto,
  obtenerProductos,
} from '../api/productos'

import type {
  ProductoCreate,
  ProductoUpdate,
  ProductoStockUpdate,
} from '../api/productos'


// ---------------------------------------------
// LISTADO ADMINISTRATIVO
// ---------------------------------------------

export function useAdminProductos() {
  return useQuery({
    queryKey: ['productos', 'admin'],
    queryFn: () =>
      obtenerProductos({
        skip: 0,
        limit: 100,
      }),
  })
}


// ---------------------------------------------
// INVALIDAR CONSULTAS
// ---------------------------------------------

function useInvalidarProductos() {
  const queryClient = useQueryClient()

  return async () => {
    await queryClient.invalidateQueries({
      queryKey: ['productos'],
    })
  }
}


// ---------------------------------------------
// CREAR
// ---------------------------------------------

export function useCrearProducto() {
  const invalidar = useInvalidarProductos()

  return useMutation({
    mutationFn: (datos: ProductoCreate) =>
      crearProducto(datos),

    onSuccess: invalidar,
  })
}


// ---------------------------------------------
// ACTUALIZAR
// ---------------------------------------------

export function useActualizarProducto() {
  const invalidar = useInvalidarProductos()

  return useMutation({
    mutationFn: ({
      id,
      datos,
    }: {
      id: number
      datos: ProductoUpdate
    }) => actualizarProducto(id, datos),

    onSuccess: invalidar,
  })
}


// ---------------------------------------------
// CAMBIAR STOCK
// ---------------------------------------------

export function useActualizarStockProducto() {
  const invalidar = useInvalidarProductos()

  return useMutation({
    mutationFn: ({
      id,
      datos,
    }: {
      id: number
      datos: ProductoStockUpdate
    }) => actualizarStockProducto(id, datos),

    onSuccess: invalidar,
  })
}


// ---------------------------------------------
// DESACTIVAR
// ---------------------------------------------

export function useDesactivarProducto() {
  const invalidar = useInvalidarProductos()

  return useMutation({
    mutationFn: (id: number) =>
      desactivarProducto(id),

    onSuccess: invalidar,
  })
}