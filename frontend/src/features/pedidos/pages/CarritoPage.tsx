import { Link } from 'react-router-dom'

import { useCartStore } from '../../../store/cartStore'


const formatoPrecio = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 2,
})


export default function CarritoPage() {
  const items = useCartStore((state) => state.items)

  const quitar = useCartStore((state) => state.quitar)

  const cambiarCantidad = useCartStore(
    (state) => state.cambiarCantidad
  )

  const vaciar = useCartStore((state) => state.vaciar)

  const total = items.reduce(
    (acumulado, item) =>
      acumulado + item.precio_unitario * item.cantidad,
    0
  )

  const cantidadTotal = items.reduce(
    (acumulado, item) => acumulado + item.cantidad,
    0
  )

  const hayStockPendiente = items.some(
    (item) => item.cantidad <= 0 ||
      item.cantidad > item.stock
  )

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5">
          <Link
            to="/"
            className="text-2xl font-bold text-orange-600"
          >
            🍔 Food Store
          </Link>

          <Link
            to="/"
            className="text-sm font-semibold text-slate-600 hover:text-orange-600"
          >
            Seguir comprando
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-9">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              Mi carrito
            </h1>

            <p className="mt-2 text-slate-600">
              {cantidadTotal} unidad
              {cantidadTotal === 1 ? '' : 'es'} seleccionada
              {cantidadTotal === 1 ? '' : 's'}
            </p>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={vaciar}
              className="rounded-lg border border-red-300 px-4 py-2 font-medium text-red-700 hover:bg-red-50"
            >
              Vaciar carrito
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <section className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <div className="text-6xl">🛒</div>

            <h2 className="mt-4 text-2xl font-semibold text-slate-800">
              Tu carrito está vacío
            </h2>

            <p className="mt-3 text-slate-600">
              Agregá productos desde nuestro catálogo.
            </p>

            <Link
              to="/"
              className="mt-6 inline-block rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700"
            >
              Explorar productos
            </Link>
          </section>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-3">
            <section className="space-y-4 lg:col-span-2">
              {items.map((item) => (
                <article
                  key={item.producto_id}
                  className="rounded-2xl bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start gap-4">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-orange-50">
                      {item.imagen_url ? (
                        <img
                          src={item.imagen_url}
                          alt={item.nombre}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span
                          className="text-4xl"
                          aria-hidden="true"
                        >
                          🍽️
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg font-bold text-slate-800">
                        {item.nombre}
                      </h2>

                      <p className="mt-1 text-sm text-slate-600">
                        Precio unitario:{' '}
                        {formatoPrecio.format(
                          item.precio_unitario
                        )}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Stock conocido: {item.stock}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <div className="flex items-center overflow-hidden rounded-lg border border-slate-300">
                          <button
                            type="button"
                            aria-label={`Reducir cantidad de ${item.nombre}`}
                            onClick={() =>
                              cambiarCantidad(
                                item.producto_id,
                                item.cantidad - 1
                              )
                            }
                            className="px-3 py-2 hover:bg-slate-100"
                          >
                            −
                          </button>

                          <span className="min-w-10 text-center font-semibold">
                            {item.cantidad}
                          </span>

                          <button
                            type="button"
                            aria-label={`Aumentar cantidad de ${item.nombre}`}
                            disabled={
                              item.cantidad >= item.stock
                            }
                            onClick={() =>
                              cambiarCantidad(
                                item.producto_id,
                                item.cantidad + 1
                              )
                            }
                            className="px-3 py-2 hover:bg-slate-100 disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            quitar(item.producto_id)
                          }
                          className="text-sm font-semibold text-red-600 hover:underline"
                        >
                          Quitar
                        </button>
                      </div>
                    </div>

                    <div className="font-bold text-slate-800">
                      {formatoPrecio.format(
                        item.precio_unitario * item.cantidad
                      )}
                    </div>
                  </div>

                  {item.cantidad > item.stock && (
                    <p className="mt-3 text-sm text-red-600">
                      La cantidad supera el stock conocido.
                    </p>
                  )}
                </article>
              ))}
            </section>

            <aside className="rounded-2xl bg-white p-6 shadow-sm lg:sticky lg:top-6">
              <h2 className="text-xl font-bold text-slate-800">
                Resumen de compra
              </h2>

              <div className="mt-5 flex justify-between text-slate-600">
                <span>Unidades</span>
                <span>{cantidadTotal}</span>
              </div>

              <div className="mt-3 flex justify-between text-lg font-bold text-slate-800">
                <span>Total estimado</span>
                <span>
                  {formatoPrecio.format(total)}
                </span>
              </div>

              <p className="mt-3 text-xs text-slate-500">
                El stock y el precio definitivo se
                verificarán al confirmar el pedido.
              </p>

              <Link
                to={hayStockPendiente ? '/carrito' : '/checkout'}
                aria-disabled={hayStockPendiente}
                onClick={(event) => {
                  if (hayStockPendiente) {
                    event.preventDefault()
                  }
                }}
                className={
                  hayStockPendiente
                    ? 'mt-6 block cursor-not-allowed rounded-lg bg-slate-300 px-5 py-3 text-center font-semibold text-slate-500'
                    : 'mt-6 block rounded-lg bg-orange-600 px-5 py-3 text-center font-semibold text-white hover:bg-orange-700'
                }
              >
                Continuar al checkout
              </Link>

              <p className="mt-3 text-center text-xs text-slate-500">
                El checkout se habilitará en el próximo paso.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  )
}