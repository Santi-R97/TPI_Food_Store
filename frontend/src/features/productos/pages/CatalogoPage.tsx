import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'

import { obtenerCategorias } from '../../categorias/api/categorias'
import { useProductos } from '../hooks/useProductos'
import ProductoCard from '../components/ProductoCard'

import { useAuthStore } from '../../../store/authStore'
import { handleApiError } from '../../../shared/api/handleApiError'


const PRODUCTOS_POR_PAGINA = 6


export default function CatalogoPage() {
  const navigate = useNavigate()

  const usuario = useAuthStore((state) => state.usuario)
  const logout = useAuthStore((state) => state.logout)

  const [busquedaTexto, setBusquedaTexto] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [categoriaId, setCategoriaId] = useState<number | undefined>()
  const [pagina, setPagina] = useState(1)
  const [errorSesion, setErrorSesion] = useState('')

  const categoriasQuery = useQuery({
    queryKey: ['categorias'],
    queryFn: obtenerCategorias,
  })

  const filtros = {
    skip: (pagina - 1) * PRODUCTOS_POR_PAGINA,
    limit: PRODUCTOS_POR_PAGINA,
    search: busqueda,
    categoria_id: categoriaId,
  }

  const productosQuery = useProductos(filtros)

  const total = productosQuery.data?.total ?? 0

  const totalPaginas = Math.max(
    1,
    Math.ceil(total / PRODUCTOS_POR_PAGINA)
  )

  function buscarProductos(
    event: React.SubmitEvent<HTMLFormElement>
  ): void {
    event.preventDefault()

    setPagina(1)
    setBusqueda(busquedaTexto.trim())
  }

  function cambiarCategoria(
    nuevaCategoria: string
  ): void {
    setPagina(1)

    setCategoriaId(
      nuevaCategoria === ''
        ? undefined
        : Number(nuevaCategoria)
    )
  }

  async function cerrarSesion(): Promise<void> {
    setErrorSesion('')

    try {
      await logout()
      navigate('/login')
    } catch (error: unknown) {
      setErrorSesion(handleApiError(error))
      navigate('/login')
    }
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link
            to="/"
            className="text-2xl font-bold text-orange-600"
          >
            🍔 Food Store
          </Link>

          <nav className="flex flex-wrap items-center gap-4">
            {usuario ? (
              <>
                <span className="text-sm text-slate-600">
                  Hola, {usuario.full_name}
                </span>

                <Link
                  to="/mis-pedidos"
                  className="text-sm font-semibold text-slate-700 hover:text-orange-600"
                >
                  Mis pedidos
                </Link>

                {usuario.role === 'admin' && (
                  <Link
                    to="/admin/resumen"
                    className="text-sm font-semibold text-orange-600"
                  >
                    Administración
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => void cerrarSesion()}
                  className="rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700"
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-700"
                >
                  Iniciar sesión
                </Link>

                <Link
                  to="/register"
                  className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white"
                >
                  Registrarse
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-9">
        <section className="mb-9">
          <h1 className="text-3xl font-bold text-slate-800">
            Nuestro catálogo
          </h1>

          <p className="mt-2 text-slate-600">
            Elegí tus comidas favoritas entre nuestros productos.
          </p>
        </section>

        {errorSesion && (
          <p
            role="alert"
            className="mb-5 rounded-lg bg-red-50 p-3 text-red-700"
          >
            {errorSesion}
          </p>
        )}

        <section className="mb-7 rounded-2xl bg-white p-5 shadow-sm">
          <div className="grid gap-4 md:grid-cols-2">
            <form
              onSubmit={buscarProductos}
              className="flex gap-2"
            >
              <input
                type="search"
                value={busquedaTexto}
                onChange={(event) =>
                  setBusquedaTexto(event.target.value)
                }
                placeholder="Buscar hamburguesas, pizzas..."
                aria-label="Buscar productos"
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-3 focus:border-orange-500 focus:outline-none"
              />

              <button
                type="submit"
                className="rounded-lg bg-orange-600 px-4 py-3 font-semibold text-white hover:bg-orange-700"
              >
                Buscar
              </button>
            </form>

            <div>
              <label
                htmlFor="categoria"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Filtrar por categoría
              </label>

              <select
                id="categoria"
                value={categoriaId ?? ''}
                onChange={(event) =>
                  cambiarCategoria(event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-3 focus:border-orange-500 focus:outline-none"
              >
                <option value="">
                  Todas las categorías
                </option>

                {(categoriasQuery.data ?? []).map(
                  (categoria) => (
                    <option
                      key={categoria.id}
                      value={categoria.id}
                    >
                      {categoria.nombre}
                    </option>
                  )
                )}
              </select>

              {categoriasQuery.isPending && (
                <p className="mt-2 text-sm text-slate-500">
                  Cargando categorías...
                </p>
              )}

              {categoriasQuery.isError && (
                <p className="mt-2 text-sm text-red-600">
                  No se pudieron cargar las categorías.
                </p>
              )}
            </div>
          </div>
        </section>

        {productosQuery.isPending ? (
          <section
            aria-label="Cargando productos"
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl bg-white shadow-sm"
              >
                <div className="h-48 bg-slate-200" />

                <div className="space-y-4 p-5">
                  <div className="h-4 w-24 rounded bg-slate-200" />
                  <div className="h-6 w-3/4 rounded bg-slate-200" />
                  <div className="h-4 w-full rounded bg-slate-200" />
                  <div className="h-8 w-1/2 rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </section>
        ) : productosQuery.isError ? (
          <section className="rounded-xl bg-red-50 p-8 text-center">
            <h2 className="text-xl font-semibold text-red-700">
              No se pudieron cargar los productos
            </h2>

            <p className="mt-2 text-sm text-red-600">
              {handleApiError(productosQuery.error)}
            </p>

            <button
              type="button"
              onClick={() => void productosQuery.refetch()}
              className="mt-5 rounded-lg bg-red-700 px-5 py-2 font-semibold text-white"
            >
              Reintentar
            </button>
          </section>
        ) : (
          <>
            <p className="mb-5 text-sm text-slate-600">
              {total} producto{total === 1 ? '' : 's'} encontrado
              {total === 1 ? '' : 's'}
            </p>

            {productosQuery.data.items.length === 0 ? (
              <section className="rounded-xl bg-white p-12 text-center shadow-sm">
                <div className="text-5xl">🔎</div>

                <h2 className="mt-4 text-xl font-semibold text-slate-800">
                  No encontramos productos
                </h2>

                <p className="mt-2 text-slate-600">
                  Probá con otra búsqueda o categoría.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setBusquedaTexto('')
                    setBusqueda('')
                    setCategoriaId(undefined)
                    setPagina(1)
                  }}
                  className="mt-5 rounded-lg bg-orange-600 px-5 py-2 font-semibold text-white"
                >
                  Limpiar filtros
                </button>
              </section>
            ) : (
              <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {productosQuery.data.items.map((producto) => (
                  <ProductoCard
                    key={producto.id}
                    producto={producto}
                  />
                ))}
              </section>
            )}

            {totalPaginas > 1 && (
              <nav
                aria-label="Paginación de productos"
                className="mt-9 flex items-center justify-center gap-4"
              >
                <button
                  type="button"
                  disabled={pagina === 1}
                  onClick={() =>
                    setPagina((actual) => Math.max(1, actual - 1))
                  }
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
                  onClick={() =>
                    setPagina((actual) =>
                      Math.min(totalPaginas, actual + 1)
                    )
                  }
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