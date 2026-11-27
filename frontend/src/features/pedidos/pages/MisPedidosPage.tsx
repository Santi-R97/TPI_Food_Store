import { useState } from 'react'
import {
  Link,
  useLocation,
} from 'react-router-dom'

import { useAuthStore } from '../../../store/authStore'
import { handleApiError } from '../../../shared/api/handleApiError'

import {
  usePedidos,
  usePedidoDetalle,
} from '../hooks/usePedidos'

import { useCancelarPedido } from '../hooks/useCancelarPedido'

import type {
  EstadoPedido,
} from '../types/pedidos'


// ---------------------------------------------
// CONFIGURACIÓN
// ---------------------------------------------

const PEDIDOS_POR_PAGINA = 10

const formatoPrecio = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 2,
})


// ---------------------------------------------
// MOSTRAR FECHAS
// ---------------------------------------------

function formatearFecha(fecha: string): string {
  const valor = new Date(fecha)

  if (Number.isNaN(valor.getTime())) {
    return fecha
  }

  return valor.toLocaleString('es-AR', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}


// ---------------------------------------------
// ESTILOS DE LOS ESTADOS
// ---------------------------------------------

function estiloEstado(estado: EstadoPedido): string {
  switch (estado) {
    case 'PENDIENTE':
      return 'bg-amber-100 text-amber-800'

    case 'EN_PREPARACION':
      return 'bg-blue-100 text-blue-800'

    case 'ENTREGADO':
      return 'bg-green-100 text-green-800'

    case 'CANCELADO':
      return 'bg-red-100 text-red-800'
  }
}


function nombreEstado(estado: EstadoPedido): string {
  switch (estado) {
    case 'PENDIENTE':
      return 'Pendiente'

    case 'EN_PREPARACION':
      return 'En preparación'

    case 'ENTREGADO':
      return 'Entregado'

    case 'CANCELADO':
      return 'Cancelado'
  }
}


// ---------------------------------------------
// PÁGINA PRINCIPAL
// ---------------------------------------------

export default function MisPedidosPage() {
  const location = useLocation()

  const usuario = useAuthStore(
    (state) => state.usuario
  )

  const estadoNavegacion = location.state as {
    pedidoCreadoId?: number
  } | null

  const pedidoCreadoId =
    estadoNavegacion?.pedidoCreadoId

  const [pagina, setPagina] = useState(1)

  const [pedidoSeleccionado, setPedidoSeleccionado] =
    useState<number | null>(null)

  const [mensajeError, setMensajeError] = useState('')
  const [mensajeExito, setMensajeExito] = useState('')

  const pedidosQuery = usePedidos(
    (pagina - 1) * PEDIDOS_POR_PAGINA,
    PEDIDOS_POR_PAGINA
  )

  const detalleQuery = usePedidoDetalle(
    pedidoSeleccionado
  )

  const cancelarMutation = useCancelarPedido()

  const total = pedidosQuery.data?.total ?? 0

  const totalPaginas = Math.max(
    1,
    Math.ceil(total / PEDIDOS_POR_PAGINA)
  )


  // ---------------------------------------------
  // MOSTRAR U OCULTAR DETALLE
  // ---------------------------------------------

  function seleccionarPedido(id: number): void {
    setMensajeError('')
    setMensajeExito('')

    setPedidoSeleccionado(
      pedidoSeleccionado === id
        ? null
        : id
    )
  }


  // ---------------------------------------------
  // CANCELAR PEDIDO PENDIENTE
  // ---------------------------------------------

  async function confirmarCancelacion(
    pedidoId: number
  ): Promise<void> {
    const confirmado = window.confirm(
      `¿Querés cancelar el pedido #${pedidoId}?`
    )

    if (!confirmado) {
      return
    }

    setMensajeError('')
    setMensajeExito('')

    try {
      await cancelarMutation.mutateAsync(pedidoId)

      setMensajeExito(
        `El pedido #${pedidoId} fue cancelado correctamente.`
      )
    } catch (error: unknown) {
      setMensajeError(handleApiError(error))
    }
  }


  return (
    <main className="min-h-screen bg-slate-100">
      {/* CABECERA */}

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-5">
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
            Volver al catálogo
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-9">

        {/* TÍTULO */}

        <section className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">
            Mis pedidos
          </h1>

          <p className="mt-2 text-slate-600">
            Consultá tus compras y revisá su estado.
          </p>
        </section>

        {/* CONFIRMACIÓN DEL CHECKOUT */}

        {pedidoCreadoId !== undefined && (
          <div className="mb-6 rounded-xl bg-green-50 p-5 text-green-800">
            <p className="font-semibold">
              ¡Pedido creado correctamente!
            </p>

            <p className="mt-2">
              Número de pedido: #{pedidoCreadoId}
            </p>
          </div>
        )}

        {/* MENSAJES DE CANCELACIÓN */}

        {mensajeExito && (
          <div
            role="status"
            className="mb-6 rounded-xl bg-green-50 p-4 text-green-800"
          >
            {mensajeExito}
          </div>
        )}

        {mensajeError && (
          <div
            role="alert"
            className="mb-6 rounded-xl bg-red-50 p-4 text-red-700"
          >
            {mensajeError}
          </div>
        )}

        {/* CARGANDO */}

        {pedidosQuery.isPending && (
          <section
            aria-label="Cargando pedidos"
            className="space-y-4"
          >
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-2xl bg-white p-6 shadow-sm"
              >
                <div className="mb-4 h-5 w-40 rounded bg-slate-200" />
                <div className="mb-3 h-4 w-64 rounded bg-slate-200" />
                <div className="h-5 w-24 rounded bg-slate-200" />
              </div>
            ))}
          </section>
        )}

        {/* ERROR AL CONSULTAR */}

        {pedidosQuery.isError && (
          <section className="rounded-xl bg-red-50 p-8 text-center">
            <h2 className="text-xl font-bold text-red-700">
              No se pudieron cargar los pedidos
            </h2>

            <p className="mt-3 text-red-600">
              {handleApiError(pedidosQuery.error)}
            </p>

            <button
              type="button"
              onClick={() => void pedidosQuery.refetch()}
              className="mt-5 rounded-lg bg-red-700 px-5 py-2 font-semibold text-white"
            >
              Reintentar
            </button>
          </section>
        )}

        {/* LISTADO DE PEDIDOS */}

        {pedidosQuery.isSuccess && (
          <>
            <p className="mb-5 text-sm text-slate-600">
              {total} pedido{total === 1 ? '' : 's'} registrado
              {total === 1 ? '' : 's'}
            </p>

            {pedidosQuery.data.items.length === 0 ? (
              <section className="rounded-2xl bg-white p-12 text-center shadow-sm">
                <div className="text-5xl">📦</div>

                <h2 className="mt-4 text-xl font-semibold text-slate-800">
                  Todavía no hay pedidos
                </h2>

                <p className="mt-3 text-slate-600">
                  Cuando realices una compra,
                  aparecerá en esta sección.
                </p>

                <Link
                  to="/"
                  className="mt-6 inline-block rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white"
                >
                  Explorar catálogo
                </Link>
              </section>
            ) : (
              <section className="space-y-5">
                {pedidosQuery.data.items.map((pedido) => {
                  const esPropio =
                    pedido.usuario_id === usuario?.id

                  const puedeCancelar =
                    esPropio &&
                    pedido.estado === 'PENDIENTE'

                  const abierto =
                    pedidoSeleccionado === pedido.id

                  return (
                    <article
                      key={pedido.id}
                      className="overflow-hidden rounded-2xl bg-white shadow-sm"
                    >
                      <div className="p-6">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <h2 className="text-xl font-bold text-slate-800">
                              Pedido #{pedido.id}
                            </h2>

                            <p className="mt-2 text-sm text-slate-500">
                              {formatearFecha(
                                pedido.created_at
                              )}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-3 py-2 text-sm font-semibold ${estiloEstado(
                              pedido.estado
                            )}`}
                          >
                            {nombreEstado(pedido.estado)}
                          </span>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <p className="text-sm text-slate-500">
                              Total
                            </p>

                            <p className="text-2xl font-bold text-orange-600">
                              {formatoPrecio.format(
                                pedido.total
                              )}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                seleccionarPedido(pedido.id)
                              }
                              className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              {abierto
                                ? 'Ocultar detalle'
                                : 'Ver detalle'}
                            </button>

                            {puedeCancelar && (
                              <button
                                type="button"
                                disabled={
                                  cancelarMutation.isPending
                                }
                                onClick={() =>
                                  void confirmarCancelacion(
                                    pedido.id
                                  )
                                }
                                className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                              >
                                {cancelarMutation.isPending
                                  ? 'Procesando...'
                                  : 'Cancelar pedido'}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* DETALLE DEL PEDIDO */}

                      {abierto && (
                        <div className="border-t border-slate-200 bg-slate-50 p-6">
                          {detalleQuery.isPending ? (
                            <p className="text-slate-600">
                              Cargando detalle...
                            </p>
                          ) : detalleQuery.isError ? (
                            <p className="text-red-600">
                              {handleApiError(
                                detalleQuery.error
                              )}
                            </p>
                          ) : (
                            <div className="space-y-5">
                              <div>
                                <h3 className="font-bold text-slate-800">
                                  Productos
                                </h3>

                                <div className="mt-3 space-y-3">
                                  {detalleQuery.data.items.map(
                                    (item, index) => (
                                      <div
                                        key={`${item.producto_id}-${index}`}
                                        className="flex flex-wrap justify-between gap-3 border-b border-slate-200 pb-3"
                                      >
                                        <div>
                                          <p className="font-medium">
                                            {item.nombre_producto}
                                          </p>

                                          <p className="text-sm text-slate-500">
                                            {item.cantidad} ×{' '}
                                            {formatoPrecio.format(
                                              item.precio_unitario
                                            )}
                                          </p>
                                        </div>

                                        <p className="font-semibold">
                                          {formatoPrecio.format(
                                            item.subtotal
                                          )}
                                        </p>
                                      </div>
                                    )
                                  )}
                                </div>
                              </div>

                              <div className="grid gap-3 text-sm sm:grid-cols-2">
                                <div>
                                  <p className="font-semibold">
                                    Dirección de entrega
                                  </p>

                                  <p className="mt-1 text-slate-600">
                                    {detalleQuery.data.direccion_entrega}
                                  </p>
                                </div>

                                <div>
                                  <p className="font-semibold">
                                    Forma de pago
                                  </p>

                                  <p className="mt-1 text-slate-600">
                                    {detalleQuery.data.forma_pago}
                                  </p>
                                </div>
                              </div>

                              {detalleQuery.data.notas && (
                                <div>
                                  <p className="text-sm font-semibold">
                                    Notas
                                  </p>

                                  <p className="mt-1 text-sm text-slate-600">
                                    {detalleQuery.data.notas}
                                  </p>
                                </div>
                              )}

                              <div className="border-t border-slate-200 pt-4 text-right">
                                <p className="text-lg font-bold text-slate-800">
                                  Total:{' '}
                                  {formatoPrecio.format(
                                    detalleQuery.data.total
                                  )}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  )
                })}
              </section>
            )}

            {/* PAGINACIÓN */}

            {totalPaginas > 1 && (
              <nav
                aria-label="Paginación de pedidos"
                className="mt-8 flex items-center justify-center gap-4"
              >
                <button
                  type="button"
                  disabled={pagina === 1}
                  onClick={() => {
                    setPagina((actual) =>
                      Math.max(1, actual - 1)
                    )

                    setPedidoSeleccionado(null)
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold disabled:opacity-40"
                >
                  Anterior
                </button>

                <span className="text-sm text-slate-700">
                  Página {pagina} de {totalPaginas}
                </span>

                <button
                  type="button"
                  disabled={pagina >= totalPaginas}
                  onClick={() => {
                    setPagina((actual) =>
                      Math.min(totalPaginas, actual + 1)
                    )

                    setPedidoSeleccionado(null)
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold disabled:opacity-40"
                >
                  Siguiente
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </main>
  )
}