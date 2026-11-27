import { useState } from 'react'
import { Link } from 'react-router-dom'

import { handleApiError } from '../../../shared/api/handleApiError'

import {
  useAdminPedidos,
  useCambiarEstadoPedido,
} from '../hooks/useAdminPedidos'

import type {
  EstadoPedido,
  Pedido,
} from '../types/pedidos'


const PEDIDOS_POR_PAGINA = 10

const formatoPrecio = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 2,
})


const nombresEstado: Record<EstadoPedido, string> = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'En preparación',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
}


const coloresEstado: Record<EstadoPedido, string> = {
  PENDIENTE: 'bg-amber-100 text-amber-800',
  EN_PREPARACION: 'bg-blue-100 text-blue-800',
  ENTREGADO: 'bg-green-100 text-green-800',
  CANCELADO: 'bg-red-100 text-red-800',
}


// ---------------------------------------------
// FORMATEAR FECHA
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
// DEFINIR TRANSICIONES PERMITIDAS
// ---------------------------------------------

function obtenerEstadosSiguientes(
  estado: EstadoPedido
): EstadoPedido[] {
  switch (estado) {
    case 'PENDIENTE':
      return ['EN_PREPARACION', 'CANCELADO']

    case 'EN_PREPARACION':
      return ['ENTREGADO', 'CANCELADO']

    case 'ENTREGADO':
    case 'CANCELADO':
      return []
  }
}


// ---------------------------------------------
// COMPONENTE DE DETALLE
// ---------------------------------------------

interface DetallePedidoProps {
  pedido: Pedido
}


function DetallePedido({
  pedido,
}: DetallePedidoProps) {
  return (
    <div className="border-t border-slate-200 bg-slate-50 p-5">
      <h3 className="mb-4 font-bold text-slate-800">
        Detalle del pedido #{pedido.id}
      </h3>

      <div className="space-y-3">
        {pedido.items.map((item, index) => (
          <div
            key={`${item.producto_id}-${index}`}
            className="flex flex-wrap justify-between gap-3 border-b border-slate-200 pb-3"
          >
            <div>
              <p className="font-medium text-slate-800">
                {item.nombre_producto}
              </p>

              <p className="text-sm text-slate-500">
                {item.cantidad} ×{' '}
                {formatoPrecio.format(item.precio_unitario)}
              </p>
            </div>

            <p className="font-semibold text-slate-800">
              {formatoPrecio.format(item.subtotal)}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <p className="font-semibold">
            Dirección de entrega
          </p>

          <p className="mt-1 text-slate-600">
            {pedido.direccion_entrega}
          </p>
        </div>

        <div>
          <p className="font-semibold">
            Forma de pago
          </p>

          <p className="mt-1 text-slate-600">
            {pedido.forma_pago}
          </p>
        </div>
      </div>

      {pedido.notas && (
        <div className="mt-4">
          <p className="text-sm font-semibold">
            Notas
          </p>

          <p className="mt-1 text-sm text-slate-600">
            {pedido.notas}
          </p>
        </div>
      )}

      <div className="mt-5 border-t border-slate-200 pt-4 text-right">
        <p className="text-lg font-bold text-slate-800">
          Total: {formatoPrecio.format(pedido.total)}
        </p>
      </div>
    </div>
  )
}


// ---------------------------------------------
// PÁGINA PRINCIPAL
// ---------------------------------------------

export default function AdminPedidosPage() {
  const [pagina, setPagina] = useState(1)

  const [filtroEstado, setFiltroEstado] =
    useState<EstadoPedido | undefined>()

  const [pedidoAbierto, setPedidoAbierto] =
    useState<number | null>(null)

  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  const [pedidoProcesando, setPedidoProcesando] =
    useState<number | null>(null)

  const pedidosQuery = useAdminPedidos(
    (pagina - 1) * PEDIDOS_POR_PAGINA,
    PEDIDOS_POR_PAGINA,
    filtroEstado
  )

  const cambiarEstadoMutation = useCambiarEstadoPedido()

  const total = pedidosQuery.data?.total ?? 0

  const totalPaginas = Math.max(
    1,
    Math.ceil(total / PEDIDOS_POR_PAGINA)
  )


  // ---------------------------------------------
  // CAMBIAR FILTRO
  // ---------------------------------------------

  function cambiarFiltro(valor: string): void {
    setPagina(1)
    setPedidoAbierto(null)

    setFiltroEstado(
      valor === ''
        ? undefined
        : valor as EstadoPedido
    )
  }


  // ---------------------------------------------
  // CAMBIAR ESTADO DEL PEDIDO
  // ---------------------------------------------

  async function cambiarEstado(
    pedido: Pedido,
    nuevoEstado: EstadoPedido
  ): Promise<void> {
    const accion = nuevoEstado === 'CANCELADO'
      ? 'cancelar'
      : `cambiar a ${nombresEstado[nuevoEstado]}`

    const confirmado = window.confirm(
      `¿Querés ${accion} el pedido #${pedido.id}?`
    )

    if (!confirmado) {
      return
    }

    setError('')
    setMensaje('')
    setPedidoProcesando(pedido.id)

    try {
      await cambiarEstadoMutation.mutateAsync({
        pedidoId: pedido.id,
        estado: nuevoEstado,
      })

      setMensaje(
        `El pedido #${pedido.id} cambió a ${nombresEstado[nuevoEstado]}.`
      )

      setPedidoAbierto(null)
    } catch (errorDesconocido: unknown) {
      setError(handleApiError(errorDesconocido))
    } finally {
      setPedidoProcesando(null)
    }
  }


  return (
    <main className="min-h-screen bg-slate-100">
      {/* CABECERA */}

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link
            to="/admin/resumen"
            className="text-2xl font-bold text-orange-600"
          >
            🍔 Food Store
          </Link>

          <nav className="flex flex-wrap gap-4 text-sm font-semibold">
            <Link
              to="/admin/resumen"
              className="text-slate-700 hover:text-orange-600"
            >
              Resumen
            </Link>

            <Link
              to="/admin/categorias"
              className="text-slate-700 hover:text-orange-600"
            >
              Categorías
            </Link>

            <Link
              to="/admin/productos"
              className="text-slate-700 hover:text-orange-600"
            >
              Productos
            </Link>

            <Link
              to="/"
              className="text-orange-600"
            >
              Catálogo
            </Link>
          </nav>
        </div>
      </header>

      {/* CONTENIDO */}

      <div className="mx-auto max-w-6xl space-y-7 px-5 py-9">
        <section>
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-orange-600">
            Administración
          </p>

          <h1 className="text-3xl font-bold text-slate-800">
            Gestión de pedidos
          </h1>

          <p className="mt-2 text-slate-600">
            Consultá todos los pedidos y administrá sus estados.
          </p>
        </section>

        {/* FILTROS */}

        <section className="flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm">
          <div className="w-full max-w-xs">
            <label
              htmlFor="filtro-estado"
              className="mb-2 block font-medium text-slate-700"
            >
              Filtrar por estado
            </label>

            <select
              id="filtro-estado"
              value={filtroEstado ?? ''}
              onChange={(event) =>
                cambiarFiltro(event.target.value)
              }
              className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-orange-500"
            >
              <option value="">Todos los estados</option>
              <option value="PENDIENTE">Pendiente</option>
              <option value="EN_PREPARACION">
                En preparación
              </option>
              <option value="ENTREGADO">Entregado</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => void pedidosQuery.refetch()}
            disabled={pedidosQuery.isFetching}
            className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 disabled:opacity-50"
          >
            {pedidosQuery.isFetching
              ? 'Actualizando...'
              : 'Actualizar pedidos'}
          </button>
        </section>

        {/* MENSAJES */}

        {mensaje && (
          <p
            role="status"
            className="rounded-xl bg-green-50 p-4 text-green-800"
          >
            {mensaje}
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-4 text-red-700"
          >
            {error}
          </p>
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
                className="animate-pulse rounded-xl bg-white p-6 shadow-sm"
              >
                <div className="mb-4 h-6 w-40 rounded bg-slate-200" />
                <div className="h-4 w-64 rounded bg-slate-200" />
              </div>
            ))}
          </section>
        )}

        {/* ERROR DE CONSULTA */}

        {pedidosQuery.isError && (
          <section
            role="alert"
            className="rounded-xl bg-red-50 p-8 text-center"
          >
            <h2 className="text-xl font-bold text-red-700">
              No se pudieron consultar los pedidos
            </h2>

            <p className="mt-2 text-red-600">
              {handleApiError(pedidosQuery.error)}
            </p>

            <button
              type="button"
              onClick={() => void pedidosQuery.refetch()}
              className="mt-5 rounded-lg bg-red-700 px-5 py-3 font-semibold text-white"
            >
              Reintentar
            </button>
          </section>
        )}

        {/* LISTADO */}

        {pedidosQuery.isSuccess && (
          <>
            <p className="text-sm text-slate-600">
              Total de pedidos encontrados: {total}
            </p>

            {pedidosQuery.data.items.length === 0 ? (
              <section className="rounded-2xl bg-white p-12 text-center shadow-sm">
                <div className="text-5xl">📦</div>

                <h2 className="mt-4 text-xl font-semibold text-slate-800">
                  No hay pedidos para mostrar
                </h2>

                <p className="mt-2 text-slate-600">
                  Probá seleccionando otro estado.
                </p>
              </section>
            ) : (
              <section className="space-y-5">
                {pedidosQuery.data.items.map((pedido) => {
                  const siguientesEstados =
                    obtenerEstadosSiguientes(pedido.estado)

                  const abierto =
                    pedidoAbierto === pedido.id

                  return (
                    <article
                      key={pedido.id}
                      className="overflow-hidden rounded-2xl bg-white shadow-sm"
                    >
                      <div className="p-6">
                        <div className="flex flex-wrap justify-between gap-4">
                          <div>
                            <h2 className="text-xl font-bold text-slate-800">
                              Pedido #{pedido.id}
                            </h2>

                            <p className="mt-2 text-sm text-slate-500">
                              Usuario ID: {pedido.usuario_id}
                            </p>

                            <p className="mt-1 text-sm text-slate-500">
                              {formatearFecha(pedido.created_at)}
                            </p>
                          </div>

                          <span
                            className={`h-fit rounded-full px-3 py-2 text-sm font-semibold ${coloresEstado[pedido.estado]}`}
                          >
                            {nombresEstado[pedido.estado]}
                          </span>
                        </div>

                        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                          <div>
                            <p className="text-sm text-slate-500">
                              Total
                            </p>

                            <p className="text-2xl font-bold text-orange-600">
                              {formatoPrecio.format(pedido.total)}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setPedidoAbierto(
                                abierto ? null : pedido.id
                              )
                            }
                            className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700"
                          >
                            {abierto
                              ? 'Ocultar detalle'
                              : 'Ver detalle'}
                          </button>
                        </div>

                        {/* ACCIONES SEGÚN EL ESTADO */}

                        {siguientesEstados.length > 0 && (
                          <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                            {siguientesEstados.map(
                              (nuevoEstado) => (
                                <button
                                  key={nuevoEstado}
                                  type="button"
                                  disabled={
                                    cambiarEstadoMutation.isPending ||
                                    pedidoProcesando !== null
                                  }
                                  onClick={() =>
                                    void cambiarEstado(
                                      pedido,
                                      nuevoEstado
                                    )
                                  }
                                  className={
                                    nuevoEstado === 'CANCELADO'
                                      ? 'rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50'
                                      : 'rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50'
                                  }
                                >
                                  {nuevoEstado === 'CANCELADO'
                                    ? 'Cancelar pedido'
                                    : `Pasar a ${nombresEstado[nuevoEstado]}`}
                                </button>
                              )
                            )}
                          </div>
                        )}

                        {siguientesEstados.length === 0 && (
                          <p className="mt-5 text-sm text-slate-500">
                            Este pedido está en un estado final
                            y no permite más cambios.
                          </p>
                        )}
                      </div>

                      {/* DETALLE */}

                      {abierto && (
                        <DetallePedido pedido={pedido} />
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
                className="flex items-center justify-center gap-4"
              >
                <button
                  type="button"
                  disabled={pagina === 1}
                  onClick={() => {
                    setPagina((actual) =>
                      Math.max(1, actual - 1)
                    )
                    setPedidoAbierto(null)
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
                    setPedidoAbierto(null)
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