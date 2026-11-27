import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table'

import type {
  ColumnDef,
} from '@tanstack/react-table'

import { useAuthStore } from '../../../store/authStore'

import { handleApiError } from '../../../shared/api/handleApiError'

import type {
  UsuarioPublic,
} from '../../auth/types/auth'

import {
  useActivarUsuario,
  useDesactivarUsuario,
  useUsuarios,
} from '../hooks/useUsuarios'


// ---------------------------------------------
// FORMATEAR FECHA
// ---------------------------------------------

function formatearFecha(fecha: string): string {
  const valor = new Date(fecha)

  if (Number.isNaN(valor.getTime())) {
    return fecha
  }

  return valor.toLocaleDateString('es-AR')
}


// ---------------------------------------------
// PÁGINA ADMINISTRATIVA
// ---------------------------------------------

export default function AdminUsuariosPage() {
  const usuarioActual = useAuthStore(
    (state) => state.usuario
  )

  const usuariosQuery = useUsuarios()

  const activarMutation = useActivarUsuario()
  const desactivarMutation = useDesactivarUsuario()

  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  const [usuarioProcesando, setUsuarioProcesando] =
    useState<number | null>(null)

  const [busqueda, setBusqueda] = useState('')

  const procesando =
    activarMutation.isPending ||
    desactivarMutation.isPending


  // ---------------------------------------------
  // ACTIVAR CUENTA
  // ---------------------------------------------

  async function confirmarActivacion(
    usuario: UsuarioPublic
  ): Promise<void> {
    const confirmado = window.confirm(
      `¿Querés activar la cuenta de "${usuario.username}"?`
    )

    if (!confirmado) {
      return
    }

    setError('')
    setMensaje('')
    setUsuarioProcesando(usuario.id)

    try {
      await activarMutation.mutateAsync(usuario.id)

      setMensaje(
        `La cuenta "${usuario.username}" fue activada correctamente.`
      )
    } catch (errorDesconocido: unknown) {
      setError(handleApiError(errorDesconocido))
    } finally {
      setUsuarioProcesando(null)
    }
  }


  // ---------------------------------------------
  // DESACTIVAR CUENTA
  // ---------------------------------------------

  async function confirmarDesactivacion(
    usuario: UsuarioPublic
  ): Promise<void> {
    // Evitar que el administrador se desactive.
    if (usuario.id === usuarioActual?.id) {
      setError(
        'No podés desactivar tu propia cuenta de administrador.'
      )
      return
    }

    const confirmado = window.confirm(
      `¿Querés desactivar la cuenta de "${usuario.username}"?`
    )

    if (!confirmado) {
      return
    }

    setError('')
    setMensaje('')
    setUsuarioProcesando(usuario.id)

    try {
      await desactivarMutation.mutateAsync(usuario.id)

      setMensaje(
        `La cuenta "${usuario.username}" fue desactivada correctamente.`
      )
    } catch (errorDesconocido: unknown) {
      setError(handleApiError(errorDesconocido))
    } finally {
      setUsuarioProcesando(null)
    }
  }


  // ---------------------------------------------
  // FILTRAR USUARIOS LOCALMENTE
  // ---------------------------------------------

  const usuariosFiltrados = useMemo(() => {
    const usuarios = usuariosQuery.data ?? []

    const texto = busqueda.trim().toLowerCase()

    if (!texto) {
      return usuarios
    }

    return usuarios.filter((usuario) => {
      return (
        usuario.username.toLowerCase().includes(texto) ||
        usuario.full_name.toLowerCase().includes(texto) ||
        usuario.email.toLowerCase().includes(texto)
      )
    })
  }, [usuariosQuery.data, busqueda])


  // ---------------------------------------------
  // COLUMNAS DE TANSTACK TABLE
  // ---------------------------------------------

  const columnas = useMemo<ColumnDef<UsuarioPublic>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'ID',
      },
      {
        accessorKey: 'username',
        header: 'Usuario',
      },
      {
        accessorKey: 'full_name',
        header: 'Nombre completo',
      },
      {
        accessorKey: 'email',
        header: 'Correo electrónico',
      },
      {
        accessorKey: 'role',
        header: 'Rol',
        cell: ({ row }) => (
          <span
            className={
              row.original.role === 'admin'
                ? 'rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700'
                : 'rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700'
            }
          >
            {row.original.role === 'admin'
              ? 'Administrador'
              : 'Cliente'}
          </span>
        ),
      },
      {
        accessorKey: 'disabled',
        header: 'Estado',
        cell: ({ row }) => (
          <span
            className={
              row.original.disabled
                ? 'rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700'
                : 'rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700'
            }
          >
            {row.original.disabled
              ? 'Desactivado'
              : 'Activo'}
          </span>
        ),
      },
      {
        accessorKey: 'created_at',
        header: 'Registro',
        cell: ({ row }) =>
          formatearFecha(row.original.created_at),
      },
      {
        id: 'acciones',
        header: 'Acciones',
        cell: ({ row }) => {
          const usuario = row.original

          const esUsuarioActual =
            usuario.id === usuarioActual?.id

          const estaProcesando =
            usuarioProcesando === usuario.id

          if (esUsuarioActual) {
            return (
              <span className="text-sm text-slate-500">
                Tu cuenta
              </span>
            )
          }

          if (usuario.disabled) {
            return (
              <button
                type="button"
                disabled={procesando}
                onClick={() =>
                  void confirmarActivacion(usuario)
                }
                className="rounded-lg bg-green-50 px-4 py-2 text-sm font-semibold text-green-700 hover:bg-green-100 disabled:opacity-50"
              >
                {estaProcesando
                  ? 'Activando...'
                  : 'Activar'}
              </button>
            )
          }

          return (
            <button
              type="button"
              disabled={procesando}
              onClick={() =>
                void confirmarDesactivacion(usuario)
              }
              className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
            >
              {estaProcesando
                ? 'Desactivando...'
                : 'Desactivar'}
            </button>
          )
        },
      },
    ],
    [usuarioActual?.id, procesando, usuarioProcesando]
  )


  // ---------------------------------------------
  // TABLA
  // ---------------------------------------------

  const tabla = useReactTable({
    data: usuariosFiltrados,
    columns: columnas,

    initialState: {
      pagination: {
        pageIndex: 0,
        pageSize: 5,
      },
    },

    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })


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
              to="/admin/pedidos"
              className="text-slate-700 hover:text-orange-600"
            >
              Pedidos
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
            Gestión de usuarios
          </h1>

          <p className="mt-2 text-slate-600">
            Consultá las cuentas registradas y administrá
            su estado de activación.
          </p>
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

        {/* TABLA */}

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Usuarios registrados
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Total: {usuariosQuery.data?.length ?? 0}
              </p>
            </div>

            <button
              type="button"
              disabled={usuariosQuery.isFetching}
              onClick={() =>
                void usuariosQuery.refetch()
              }
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
            >
              {usuariosQuery.isFetching
                ? 'Actualizando...'
                : 'Actualizar listado'}
            </button>
          </div>

          {/* BUSCADOR */}

          <div className="mb-6">
            <label
              htmlFor="buscar-usuarios"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Buscar usuario
            </label>

            <input
              id="buscar-usuarios"
              type="search"
              value={busqueda}
              onChange={(event) => {
                setBusqueda(event.target.value)
                tabla.setPageIndex(0)
              }}
              placeholder="Buscar por usuario, nombre o correo..."
              className="w-full max-w-lg rounded-lg border border-slate-300 p-3 outline-none focus:border-orange-500"
            />
          </div>

          {/* CARGANDO */}

          {usuariosQuery.isPending && (
            <div className="space-y-3">
              {Array.from({ length: 3 }, (_, index) => (
                <div
                  key={index}
                  className="h-12 animate-pulse rounded-lg bg-slate-100"
                />
              ))}
            </div>
          )}

          {/* ERROR */}

          {usuariosQuery.isError && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 p-5 text-red-700"
            >
              <p>
                {handleApiError(usuariosQuery.error)}
              </p>

              <button
                type="button"
                onClick={() => void usuariosQuery.refetch()}
                className="mt-3 font-semibold underline"
              >
                Reintentar
              </button>
            </div>
          )}

          {/* ESTADO VACÍO */}

          {usuariosQuery.isSuccess &&
            usuariosFiltrados.length === 0 && (
              <p className="rounded-lg bg-slate-50 p-8 text-center text-slate-600">
                No se encontraron usuarios.
              </p>
            )}

          {/* LISTADO */}

          {usuariosQuery.isSuccess &&
            usuariosFiltrados.length > 0 && (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="bg-slate-50">
                      {tabla.getHeaderGroups().map((grupo) => (
                        <tr key={grupo.id}>
                          {grupo.headers.map((header) => (
                            <th
                              key={header.id}
                              className="border-b border-slate-200 p-3 font-semibold text-slate-700"
                            >
                              {flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                            </th>
                          ))}
                        </tr>
                      ))}
                    </thead>

                    <tbody>
                      {tabla.getRowModel().rows.map((fila) => (
                        <tr
                          key={fila.id}
                          className="border-b border-slate-100 hover:bg-slate-50"
                        >
                          {fila.getVisibleCells().map((celda) => (
                            <td
                              key={celda.id}
                              className="p-3 align-top"
                            >
                              {flexRender(
                                celda.column.columnDef.cell,
                                celda.getContext()
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-sm text-slate-600">
                    Página{' '}
                    {tabla.getState().pagination.pageIndex + 1}{' '}
                    de {tabla.getPageCount()}
                  </p>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={!tabla.getCanPreviousPage()}
                      onClick={() => tabla.previousPage()}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-40"
                    >
                      Anterior
                    </button>

                    <button
                      type="button"
                      disabled={!tabla.getCanNextPage()}
                      onClick={() => tabla.nextPage()}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-40"
                    >
                      Siguiente
                    </button>
                  </div>
                </div>
              </>
            )}
        </section>

        <section className="rounded-xl border border-orange-100 bg-orange-50 p-5">
          <h2 className="font-semibold text-slate-800">
            Importante
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            La desactivación de usuarios es lógica:
            las cuentas permanecen en PostgreSQL.
            No se eliminan sus pedidos ni su historial.
          </p>

          <p className="mt-2 text-sm text-slate-600">
            El administrador no puede desactivar su
            propia cuenta. Esta regla también se valida
            en el backend.
          </p>
        </section>
      </div>
    </main>
  )
}