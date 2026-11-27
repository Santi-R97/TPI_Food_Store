import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { useAuthStore } from '../../../store/authStore'
import { handleApiError } from '../../../shared/api/handleApiError'
import { useResumenPedidos } from '../hooks/useResumenPedidos'


const formatoPrecio = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 2,
})


interface TarjetaIndicadorProps {
  titulo: string
  valor: string | number
  descripcion: string
  icono: string
}


function TarjetaIndicador({
  titulo,
  valor,
  descripcion,
  icono,
}: TarjetaIndicadorProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-semibold text-slate-600">
          {titulo}
        </h2>

        <span
          aria-hidden="true"
          className="text-3xl"
        >
          {icono}
        </span>
      </div>

      <p className="break-words text-3xl font-bold text-slate-800">
        {valor}
      </p>

      <p className="mt-3 text-sm text-slate-500">
        {descripcion}
      </p>
    </article>
  )
}


export default function AdminResumenPage() {
  const navigate = useNavigate()

  const usuario = useAuthStore(
    (state) => state.usuario
  )

  const logout = useAuthStore(
    (state) => state.logout
  )

  const resumenQuery = useResumenPedidos()

  const [cerrandoSesion, setCerrandoSesion] =
    useState(false)


  // ---------------------------------------------
  // CERRAR SESIÓN
  // ---------------------------------------------

  async function cerrarSesion(): Promise<void> {
    setCerrandoSesion(true)

    try {
      await logout()
    } catch {
      // El store limpia la sesión local incluso
      // si la solicitud de logout falla.
    } finally {
      setCerrandoSesion(false)
      navigate('/login', { replace: true })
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

          <nav className="flex flex-wrap items-center gap-4">
            <Link
              to="/"
              className="text-sm font-semibold text-slate-700 hover:text-orange-600"
            >
              Ver catálogo
            </Link>

            <span className="text-sm text-slate-600">
              {usuario?.full_name}
              {' '}
              (Administrador)
            </span>

            <button
              type="button"
              onClick={() => void cerrarSesion()}
              disabled={cerrandoSesion}
              className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              {cerrandoSesion
                ? 'Cerrando...'
                : 'Cerrar sesión'}
            </button>
          </nav>
        </div>
      </header>

      {/* CONTENIDO */}

      <div className="mx-auto max-w-6xl px-5 py-9">
        <section className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-orange-600">
            Administración
          </p>

          <h1 className="text-3xl font-bold text-slate-800">
            Resumen del negocio
          </h1>

          <p className="mt-3 text-slate-600">
            Consultá los pedidos y los ingresos
            registrados en Food Store.
          </p>
        </section>

        {/* CARGANDO */}

        {resumenQuery.isPending && (
          <section
            aria-label="Cargando indicadores"
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-2xl bg-white p-6 shadow-sm"
              >
                <div className="mb-5 h-5 w-36 rounded bg-slate-200" />
                <div className="mb-4 h-9 w-24 rounded bg-slate-200" />
                <div className="h-4 w-48 rounded bg-slate-200" />
              </div>
            ))}
          </section>
        )}

        {/* ERROR */}

        {resumenQuery.isError && (
          <section
            role="alert"
            className="rounded-xl bg-red-50 p-8 text-center"
          >
            <h2 className="text-xl font-semibold text-red-700">
              No se pudo cargar el resumen
            </h2>

            <p className="mt-3 text-sm text-red-600">
              {handleApiError(resumenQuery.error)}
            </p>

            <button
              type="button"
              onClick={() => void resumenQuery.refetch()}
              className="mt-5 rounded-lg bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800"
            >
              Reintentar
            </button>
          </section>
        )}

        {/* INDICADORES REALES */}

        {resumenQuery.isSuccess && (
          <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-500">
                Información obtenida desde PostgreSQL
              </p>

              <button
                type="button"
                onClick={() => void resumenQuery.refetch()}
                disabled={resumenQuery.isFetching}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {resumenQuery.isFetching
                  ? 'Actualizando...'
                  : 'Actualizar datos'}
              </button>
            </div>

            <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <TarjetaIndicador
                titulo="Pedidos pendientes"
                valor={resumenQuery.data.pendientes}
                descripcion="Pedidos esperando preparación."
                icono="⏳"
              />

              <TarjetaIndicador
                titulo="En preparación"
                valor={resumenQuery.data.en_preparacion}
                descripcion="Pedidos que están preparándose."
                icono="👨‍🍳"
              />

              <TarjetaIndicador
                titulo="Pedidos entregados"
                valor={resumenQuery.data.entregados}
                descripcion="Pedidos finalizados y entregados."
                icono="✅"
              />

              <TarjetaIndicador
                titulo="Pedidos cancelados"
                valor={resumenQuery.data.cancelados}
                descripcion="Pedidos que fueron cancelados."
                icono="❌"
              />

              <TarjetaIndicador
                titulo="Pedidos de hoy"
                valor={resumenQuery.data.pedidos_hoy}
                descripcion="Pedidos registrados durante el día, según el horario UTC del backend."
                icono="📅"
              />

              <TarjetaIndicador
                titulo="Ingresos por entregas"
                valor={formatoPrecio.format(
                  resumenQuery.data.ingresos_entregados
                )}
                descripcion="Suma de los importes de pedidos entregados."
                icono="💰"
              />
            </section>

            <section className="mt-8 rounded-2xl border border-orange-100 bg-orange-50 p-6">
              <h2 className="text-lg font-bold text-slate-800">
                Gestión administrativa
              </h2>

              <p className="mt-2 text-slate-600">
                En los siguientes pasos incorporaremos
                la administración de categorías,
                productos, pedidos y usuarios.
              </p>
            </section>
          </>
        )}
      </div>
    </main>
  )
}