import { axiosInstance } from '../../../shared/api/axiosInstance'

import type { Categoria } from '../types/categorias'


// ---------------------------------------------
// DATOS PARA CREAR UNA CATEGORÍA
// ---------------------------------------------

export interface CategoriaCreate {
  nombre: string
  descripcion: string | null
}


// ---------------------------------------------
// DATOS PARA ACTUALIZAR UNA CATEGORÍA
// ---------------------------------------------

export interface CategoriaUpdate {
  nombre?: string
  descripcion?: string | null
}


// ---------------------------------------------
// LISTAR CATEGORÍAS ACTIVAS
// ---------------------------------------------

export async function obtenerCategorias(): Promise<Categoria[]> {
  const response = await axiosInstance.get<Categoria[]>(
    '/categorias'
  )

  return response.data
}


// ---------------------------------------------
// CREAR CATEGORÍA
// ---------------------------------------------

export async function crearCategoria(
  datos: CategoriaCreate
): Promise<Categoria> {
  const response = await axiosInstance.post<Categoria>(
    '/categorias',
    datos
  )

  return response.data
}


// ---------------------------------------------
// ACTUALIZAR CATEGORÍA
// ---------------------------------------------

export async function actualizarCategoria(
  id: number,
  datos: CategoriaUpdate
): Promise<Categoria> {
  const response = await axiosInstance.put<Categoria>(
    `/categorias/${id}`,
    datos
  )

  return response.data
}


// ---------------------------------------------
// DESACTIVAR CATEGORÍA
// ---------------------------------------------

export async function desactivarCategoria(
  id: number
): Promise<void> {
  await axiosInstance.delete(`/categorias/${id}`)
}