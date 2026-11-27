import { axiosInstance } from '../../../shared/api/axiosInstance'

import type {
  FiltrosProductos,
  Producto,
  ProductosPaginados,
} from '../types/productos'


export interface ProductoCreate {
  categoria_id: number
  nombre: string
  descripcion: string | null
  precio_base: number
  imagen_url: string | null
  stock: number
  disponible: boolean
}

export type ProductoUpdate = Partial<ProductoCreate>

export interface ProductoStockUpdate {
  stock: number
  disponible: boolean
}


// ---------------------------------------------
// LISTAR PRODUCTOS
// ---------------------------------------------

export async function obtenerProductos(
  filtros: FiltrosProductos
): Promise<ProductosPaginados> {
  const response = await axiosInstance.get<ProductosPaginados>(
    '/productos',
    {
      params: filtros,
    }
  )

  return response.data
}


// ---------------------------------------------
// CONSULTAR UN PRODUCTO
// ---------------------------------------------

export async function obtenerProductoPorId(
  id: number
): Promise<Producto> {
  const response = await axiosInstance.get<Producto>(
    `/productos/${id}`
  )

  return response.data
}


// ---------------------------------------------
// CREAR PRODUCTO
// ---------------------------------------------

export async function crearProducto(
  datos: ProductoCreate
): Promise<Producto> {
  const response = await axiosInstance.post<Producto>(
    '/productos',
    datos
  )

  return response.data
}


// ---------------------------------------------
// ACTUALIZAR PRODUCTO
// ---------------------------------------------

export async function actualizarProducto(
  id: number,
  datos: ProductoUpdate
): Promise<Producto> {
  const response = await axiosInstance.put<Producto>(
    `/productos/${id}`,
    datos
  )

  return response.data
}


// ---------------------------------------------
// ACTUALIZAR STOCK Y DISPONIBILIDAD
// ---------------------------------------------

export async function actualizarStockProducto(
  id: number,
  datos: ProductoStockUpdate
): Promise<Producto> {
  const response = await axiosInstance.patch<Producto>(
    `/productos/${id}/stock`,
    datos
  )

  return response.data
}


// ---------------------------------------------
// BAJA LÓGICA
// ---------------------------------------------

export async function desactivarProducto(
  id: number
): Promise<void> {
  await axiosInstance.delete(`/productos/${id}`)
}