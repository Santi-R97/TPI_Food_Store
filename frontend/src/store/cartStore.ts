import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import type { Producto } from '../features/productos/types/productos'


// ---------------------------------------------
// TIPO DE PRODUCTO EN EL CARRITO
// ---------------------------------------------

export interface CartItem {
  producto_id: number
  nombre: string
  precio_unitario: number
  cantidad: number
  stock: number
  imagen_url: string | null
}


// ---------------------------------------------
// ESTADO DEL CARRITO
// ---------------------------------------------

interface CartState {
  items: CartItem[]

  agregar: (producto: Producto) => void

  quitar: (productoId: number) => void

  cambiarCantidad: (
    productoId: number,
    cantidad: number
  ) => void

  actualizarStock: (
    productoId: number,
    stock: number
  ) => void

  vaciar: () => void

  total: () => number

  cantidadTotal: () => number
}


// ---------------------------------------------
// STORE DE ZUSTAND
// ---------------------------------------------

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      // ---------------------------------------
      // AGREGAR PRODUCTO
      // ---------------------------------------

      agregar: (producto) => {
        if (
          !producto.activo ||
          !producto.disponible ||
          producto.stock <= 0
        ) {
          return
        }

        set((state) => {
          const existente = state.items.find(
            (item) => item.producto_id === producto.id
          )

          if (existente) {
            return {
              items: state.items.map((item) => {
                if (item.producto_id !== producto.id) {
                  return item
                }

                const stockActual = producto.stock

                return {
                  ...item,
                  nombre: producto.nombre,
                  precio_unitario: producto.precio_base,
                  imagen_url: producto.imagen_url,
                  stock: stockActual,
                  cantidad: Math.min(
                    item.cantidad + 1,
                    stockActual
                  ),
                }
              }),
            }
          }

          const nuevoItem: CartItem = {
            producto_id: producto.id,
            nombre: producto.nombre,
            precio_unitario: producto.precio_base,
            cantidad: 1,
            stock: producto.stock,
            imagen_url: producto.imagen_url,
          }

          return {
            items: [...state.items, nuevoItem],
          }
        })
      },

      // ---------------------------------------
      // QUITAR PRODUCTO
      // ---------------------------------------

      quitar: (productoId) => {
        set((state) => ({
          items: state.items.filter(
            (item) => item.producto_id !== productoId
          ),
        }))
      },

      // ---------------------------------------
      // CAMBIAR CANTIDAD
      // ---------------------------------------

      cambiarCantidad: (productoId, cantidad) => {
        if (!Number.isInteger(cantidad)) {
          return
        }

        if (cantidad <= 0) {
          get().quitar(productoId)
          return
        }

        set((state) => ({
          items: state.items.map((item) => {
            if (item.producto_id !== productoId) {
              return item
            }

            return {
              ...item,
              cantidad: Math.min(cantidad, item.stock),
            }
          }),
        }))
      },

      // ---------------------------------------
      // ACTUALIZAR STOCK CONOCIDO
      // ---------------------------------------

      actualizarStock: (productoId, stock) => {
        const stockSeguro = Math.max(0, stock)

        set((state) => ({
          items: state.items.map((item) =>
            item.producto_id === productoId
              ? {
                  ...item,
                  stock: stockSeguro,
                  cantidad: Math.min(
                    item.cantidad,
                    stockSeguro
                  ),
                }
              : item
          ),
        }))
      },

      // ---------------------------------------
      // VACIAR CARRITO
      // ---------------------------------------

      vaciar: () => {
        set({ items: [] })
      },

      // ---------------------------------------
      // CALCULAR TOTAL
      // ---------------------------------------

      total: () => {
        return get().items.reduce(
          (acumulado, item) =>
            acumulado +
            item.precio_unitario * item.cantidad,
          0
        )
      },

      // ---------------------------------------
      // CONTAR UNIDADES
      // ---------------------------------------

      cantidadTotal: () => {
        return get().items.reduce(
          (acumulado, item) =>
            acumulado + item.cantidad,
          0
        )
      },
    }),
    {
      name: 'foodstore-carrito',

      partialize: (state) => ({
        items: state.items,
      }),
    }
  )
)