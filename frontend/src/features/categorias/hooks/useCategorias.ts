import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  actualizarCategoria,
  crearCategoria,
  desactivarCategoria,
  obtenerCategorias,
} from '../api/categorias'

import type {
  CategoriaCreate,
  CategoriaUpdate,
} from '../api/categorias'


// ---------------------------------------------
// CONSULTAR CATEGORÍAS
// ---------------------------------------------

export function useCategorias() {
  return useQuery({
    queryKey: ['categorias'],
    queryFn: obtenerCategorias,
  })
}


// ---------------------------------------------
// ACTUALIZAR EL CACHÉ RELACIONADO
// ---------------------------------------------

function useInvalidarCategorias() {
  const queryClient = useQueryClient()

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ['categorias'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['productos'],
      }),
    ])
  }
}


// ---------------------------------------------
// CREAR CATEGORÍA
// ---------------------------------------------

export function useCrearCategoria() {
  const invalidar = useInvalidarCategorias()

  return useMutation({
    mutationFn: (datos: CategoriaCreate) =>
      crearCategoria(datos),

    onSuccess: invalidar,
  })
}


// ---------------------------------------------
// ACTUALIZAR CATEGORÍA
// ---------------------------------------------

export function useActualizarCategoria() {
  const invalidar = useInvalidarCategorias()

  return useMutation({
    mutationFn: ({
      id,
      datos,
    }: {
      id: number
      datos: CategoriaUpdate
    }) => actualizarCategoria(id, datos),

    onSuccess: invalidar,
  })
}


// ---------------------------------------------
// DESACTIVAR CATEGORÍA
// ---------------------------------------------

export function useDesactivarCategoria() {
  const invalidar = useInvalidarCategorias()

  return useMutation({
    mutationFn: (id: number) =>
      desactivarCategoria(id),

    onSuccess: invalidar,
  })
}