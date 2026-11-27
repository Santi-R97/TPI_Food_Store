import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { Link, useNavigate } from 'react-router-dom'

import { useCartStore } from '../../../store/cartStore'
import { handleApiError } from '../../../shared/api/handleApiError'

import { useCrearPedido } from '../hooks/useCrearPedido'

import type { FormaPago } from '../types/pedidos'


const formatoPrecio = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 2,
})


export default function CheckoutPage() {
  const navigate = useNavigate()

  const items = useCartStore((state) => state.items)
  const vaciarCarrito = useCartStore((state) => state.vaciar)

  const crearPedidoMutation = useCrearPedido()

  const [error, setError] = useState('')

  const totalEstimado = items.reduce(
    (acumulado, item) =>
      acumulado + item.precio_unitario * item.cantidad,
    0
  )

  const cantidadTotal = items.reduce(
    (acumulado, item) => acumulado + item.cantidad,
    0
  )

  const form = useForm({
    defaultValues: {
      direccion_entrega: '',
      forma_pago: 'EFECTIVO' as FormaPago,
      notas: '',
    },

    onSubmit: async ({ value }) => {
      setError('')

      const direccion = value.direccion_entrega.trim()

      if (
        direccion.length < 5 ||
        direccion.length > 200
      ) {
        setError(
          'La dirección debe tener entre 5 y 200 caracteres.'
        )
        return
      }

      if (
        value.forma_pago !== 'EFECTIVO' &&
        value.forma_pago !== 'TRANSFERENCIA'
      ) {
        setError('Seleccioná una forma de pago válida.')
        return
      }

      if (items.length === 0) {
        setError('Agregá al menos un producto al carrito.')
        return
      }

      if (
        items.some(
          (item) =>
            !Number.isInteger(item.cantidad) ||
            item.cantidad < 1 ||
            item.cantidad > item.stock
        )
      ) {
        setError(
          'Revisá las cantidades y el stock de tu carrito.'
        )
        return
      }

      try {
        const pedido = await crearPedidoMutation.mutateAsync({
          items: items.map((item) => ({
            producto_id: item.producto_id,
            cantidad: item.cantidad,
          })),
          forma_pago: value.forma_pago,
          direccion_entrega: direccion,
          notas: value.notas.trim() || null,
        })

        // Solo vaciamos el carrito cuando FastAPI
        // confirma que creó el pedido.
        vaciarCarrito()

        navigate('/mis-pedidos', {
          replace: true,
          state: {
            pedidoCreadoId: pedido.id,
          },
        })
      } catch (errorDesconocido: unknown) {
        setError(handleApiError(errorDesconocido))
      }
    },
  })

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
          <Link
            to="/"
            className="text-2xl font-bold text-orange-600"
          >
            🍔 Food Store
          </Link>

          <Link
            to="/carrito"
            className="text-sm font-semibold text-slate-600 hover:text-orange-600"
          >
            Volver al carrito
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-9">
        <h1 className="text-3xl font-bold text-slate-800">
          Confirmar compra
        </h1>

        <p className="mt-2 text-slate-600">
          Completá los datos para realizar tu pedido.
        </p>

        {items.length === 0 ? (
          <section className="mt-7 rounded-2xl bg-white p-10 text-center shadow-sm">
            <div className="text-5xl">🛒</div>

            <h2 className="mt-4 text-xl font-semibold">
              Tu carrito está vacío
            </h2>

            <p className="mt-2 text-slate-600">
              Primero seleccioná algunos productos.
            </p>

            <Link
              to="/"
              className="mt-5 inline-block rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white"
            >
              Ir al catálogo
            </Link>
          </section>
        ) : (
          <div className="mt-7 grid items-start gap-6 lg:grid-cols-3">
            <section className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
              <h2 className="mb-6 text-xl font-bold text-slate-800">
                Datos de entrega
              </h2>

              <form
                className="space-y-6"
                onSubmit={(event) => {
                  event.preventDefault()
                  event.stopPropagation()
                  void form.handleSubmit()
                }}
              >
                <form.Field
                  name="direccion_entrega"
                  validators={{
                    onBlur: ({ value }) => {
                      const longitud = value.trim().length

                      if (longitud < 5 || longitud > 200) {
                        return 'La dirección debe tener entre 5 y 200 caracteres'
                      }

                      return undefined
                    },
                  }}
                >
                  {(field) => (
                    <div>
                      <label
                        htmlFor={field.name}
                        className="mb-2 block font-medium text-slate-700"
                      >
                        Dirección de entrega
                      </label>

                      <input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        placeholder="Ej.: Av. San Martín 123, Córdoba"
                        autoComplete="street-address"
                        maxLength={200}
                        className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-orange-500"
                      />

                      {field.state.meta.isTouched &&
                        field.state.meta.errors.length > 0 && (
                          <p className="mt-2 text-sm text-red-600">
                            {field.state.meta.errors.join(', ')}
                          </p>
                        )}
                    </div>
                  )}
                </form.Field>

                <form.Field name="forma_pago">
                  {(field) => (
                    <div>
                      <label
                        htmlFor={field.name}
                        className="mb-2 block font-medium text-slate-700"
                      >
                        Forma de pago
                      </label>

                      <select
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(
                            event.target.value as FormaPago
                          )
                        }
                        className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-orange-500"
                      >
                        <option value="EFECTIVO">
                          Efectivo
                        </option>

                        <option value="TRANSFERENCIA">
                          Transferencia
                        </option>
                      </select>

                      <p className="mt-2 text-xs text-slate-500">
                        El pago se coordina manualmente.
                        No se realiza ningún cobro en línea.
                      </p>
                    </div>
                  )}
                </form.Field>

                <form.Field name="notas">
                  {(field) => (
                    <div>
                      <label
                        htmlFor={field.name}
                        className="mb-2 block font-medium text-slate-700"
                      >
                        Notas (opcional)
                      </label>

                      <textarea
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        placeholder="Indicaciones para la entrega..."
                        rows={4}
                        className="w-full resize-y rounded-lg border border-slate-300 p-3 outline-none focus:border-orange-500"
                      />
                    </div>
                  )}
                </form.Field>

                {error && (
                  <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
                  >
                    {error}
                  </div>
                )}

                <form.Subscribe
                  selector={(state) => ({
                    canSubmit: state.canSubmit,
                    isSubmitting: state.isSubmitting,
                  })}
                >
                  {({ canSubmit, isSubmitting }) => (
                    <button
                      type="submit"
                      disabled={
                        !canSubmit ||
                        isSubmitting ||
                        crearPedidoMutation.isPending
                      }
                      className="w-full rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isSubmitting ||
                      crearPedidoMutation.isPending
                        ? 'Confirmando pedido...'
                        : 'Confirmar pedido'}
                    </button>
                  )}
                </form.Subscribe>
              </form>
            </section>

            <aside className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-800">
                Resumen del carrito
              </h2>

              <div className="mt-5 space-y-4">
                {items.map((item) => (
                  <div
                    key={item.producto_id}
                    className="flex justify-between gap-3 border-b border-slate-100 pb-3"
                  >
                    <div>
                      <p className="font-medium text-slate-800">
                        {item.nombre}
                      </p>

                      <p className="text-sm text-slate-500">
                        Cantidad: {item.cantidad}
                      </p>
                    </div>

                    <span className="shrink-0 font-semibold text-slate-800">
                      {formatoPrecio.format(
                        item.precio_unitario * item.cantidad
                      )}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex justify-between text-sm text-slate-600">
                <span>Unidades</span>
                <span>{cantidadTotal}</span>
              </div>

              <div className="mt-4 flex justify-between gap-3 text-lg font-bold">
                <span>Total estimado</span>
                <span className="text-orange-600">
                  {formatoPrecio.format(totalEstimado)}
                </span>
              </div>

              <p className="mt-4 text-xs text-slate-500">
                FastAPI verificará los precios y el stock
                antes de registrar la compra. El importe
                definitivo será el que calcule el servidor.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  )
}