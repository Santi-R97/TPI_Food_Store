import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from '@tanstack/react-form'

import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table'

import type {
  ColumnDef,
} from '@tanstack/react-table'

import { handleApiError } from '../../../shared/api/handleApiError'

import type { Categoria } from '../types/categorias'

import {
  useActualizarCategoria,
  useCategorias,
  useCrearCategoria,
  useDesactivarCategoria,
} from '../hooks/useCategorias'


// ---------------------------------------------
// FORMULARIO DE CREACIÓN Y EDICIÓN
// ---------------------------------------------

interface CategoriaFormProps {
  categoria: Categoria | null
  alGuardar: (mensaje: string) => void
  alCancelar: () => void
}


function CategoriaForm({
  categoria,
  alGuardar,
  alCancelar,
}: CategoriaFormProps) {
  const [error, setError] = useState('')

  const crearMutation = useCrearCategoria()
  const actualizarMutation = useActualizarCategoria()

  const editando = categoria !== null

  const form = useForm({
    defaultValues: {
      nombre: categoria?.nombre ?? '',
      descripcion: categoria?.descripcion ?? '',
    },

    onSubmit: async ({ value }) => {
      setError('')

      const nombre = value.nombre.trim()

      if (nombre.length < 2 || nombre.length > 100) {
        setError(
          'El nombre debe tener entre 2 y 100 caracteres.'
        )
        return
      }

      const datos = {
        nombre,
        descripcion:
          value.descripcion.trim() || null,
      }

      try {
        if (categoria) {
          await actualizarMutation.mutateAsync({
            id: categoria.id,
            datos,
          })

          alGuardar('Categoría actualizada correctamente.')
        } else {
          await crearMutation.mutateAsync(datos)

          form.reset()

          alGuardar('Categoría creada correctamente.')
        }
      } catch (errorDesconocido: unknown) {
        setError(handleApiError(errorDesconocido))
      }
    },
  })

  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-xl font-bold text-slate-800">
        {editando ? 'Editar categoría' : 'Nueva categoría'}
      </h2>

      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault()
          event.stopPropagation()
          void form.handleSubmit()
        }}
      >
        <form.Field
          name="nombre"
          validators={{
            onBlur: ({ value }) => {
              const longitud = value.trim().length

              if (longitud < 2 || longitud > 100) {
                return 'Ingresá entre 2 y 100 caracteres'
              }

              return undefined
            },
          }}
        >
          {(field) => (
            <div>
              <label
                htmlFor="categoria-nombre"
                className="mb-2 block font-medium text-slate-700"
              >
                Nombre
              </label>

              <input
                id="categoria-nombre"
                name={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(event.target.value)
                }
                maxLength={100}
                placeholder="Ej.: Promociones"
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-orange-500"
              />

              {field.state.meta.isTouched &&
                field.state.meta.errors.length > 0 && (
                  <p className="mt-1 text-sm text-red-600">
                    {field.state.meta.errors.join(', ')}
                  </p>
                )}
            </div>
          )}
        </form.Field>

        <form.Field name="descripcion">
          {(field) => (
            <div>
              <label
                htmlFor="categoria-descripcion"
                className="mb-2 block font-medium text-slate-700"
              >
                Descripción (opcional)
              </label>

              <textarea
                id="categoria-descripcion"
                name={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(event.target.value)
                }
                rows={3}
                placeholder="Descripción de la categoría"
                className="w-full resize-y rounded-lg border border-slate-300 p-3 outline-none focus:border-orange-500"
              />
            </div>
          )}
        </form.Field>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <form.Subscribe
          selector={(state) => ({
            canSubmit: state.canSubmit,
            isSubmitting: state.isSubmitting,
          })}
        >
          {({ canSubmit, isSubmitting }) => (
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={!canSubmit || isSubmitting}
                className="rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
              >
                {isSubmitting
                  ? 'Guardando...'
                  : editando
                    ? 'Guardar cambios'
                    : 'Crear categoría'}
              </button>

              {editando && (
                <button
                  type="button"
                  onClick={alCancelar}
                  className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700"
                >
                  Cancelar edición
                </button>
              )}
            </div>
          )}
        </form.Subscribe>
      </form>
    </section>
  )
}


// ---------------------------------------------
// PÁGINA ADMINISTRATIVA
// ---------------------------------------------

export default function AdminCategoriasPage() {
  const categoriasQuery = useCategorias()
  const desactivarMutation = useDesactivarCategoria()

  const [categoriaEditando, setCategoriaEditando] =
    useState<Categoria | null>(null)

  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  const columnas = useMemo<ColumnDef<Categoria>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'ID',
      },
      {
        accessorKey: 'nombre',
        header: 'Nombre',
      },
      {
        accessorKey: 'descripcion',
        header: 'Descripción',
        cell: ({ row }) =>
          row.original.descripcion || 'Sin descripción',
      },
      {
        accessorKey: 'activo',
        header: 'Estado',
        cell: ({ row }) => (
          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
            {row.original.activo ? 'Activa' : 'Inactiva'}
          </span>
        ),
      },
      {
        id: 'acciones',
        header: 'Acciones',
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setCategoriaEditando(row.original)
                setMensaje('')
                setError('')
              }}
              className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
            >
              Editar
            </button>

            <button
              type="button"
              disabled={desactivarMutation.isPending}
              onClick={() =>
                void confirmarDesactivacion(row.original)
              }
              className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
            >
              Desactivar
            </button>
          </div>
        ),
      },
    ],
    [desactivarMutation.isPending]
  )

  const tabla = useReactTable({
    data: categoriasQuery.data ?? [],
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


  async function confirmarDesactivacion(
    categoria: Categoria
  ): Promise<void> {
    const confirmado = window.confirm(
      `¿Querés desactivar la categoría "${categoria.nombre}"?`
    )

    if (!confirmado) {
      return
    }

    setError('')
    setMensaje('')

    try {
      await desactivarMutation.mutateAsync(categoria.id)

      if (categoriaEditando?.id === categoria.id) {
        setCategoriaEditando(null)
      }

      setMensaje(
        `La categoría "${categoria.nombre}" fue desactivada.`
      )
    } catch (errorDesconocido: unknown) {
      setError(handleApiError(errorDesconocido))
    }
  }


  return (
    <main className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link
            to="/admin/resumen"
            className="text-2xl font-bold text-orange-600"
          >
            🍔 Food Store
          </Link>

          <nav className="flex flex-wrap gap-4">
            <Link
              to="/admin/resumen"
              className="font-semibold text-slate-700"
            >
              Resumen
            </Link>

            <Link
              to="/"
              className="font-semibold text-orange-600"
            >
              Catálogo
            </Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-7 px-5 py-9">
        <section>
          <p className="mb-2 text-sm font-semibold uppercase text-orange-600">
            Administración
          </p>

          <h1 className="text-3xl font-bold text-slate-800">
            Gestión de categorías
          </h1>

          <p className="mt-2 text-slate-600">
            Creá, modificá y desactivá categorías del catálogo.
          </p>
        </section>

        {mensaje && (
          <p
            role="status"
            className="rounded-lg bg-green-50 p-4 text-green-800"
          >
            {mensaje}
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-4 text-red-700"
          >
            {error}
          </p>
        )}

        <CategoriaForm
          key={categoriaEditando?.id ?? 'nueva'}
          categoria={categoriaEditando}
          alGuardar={(texto) => {
            setMensaje(texto)
            setError('')
            setCategoriaEditando(null)
          }}
          alCancelar={() => setCategoriaEditando(null)}
        />

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-800">
              Categorías activas
            </h2>

            <button
              type="button"
              onClick={() => void categoriasQuery.refetch()}
              disabled={categoriasQuery.isFetching}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50"
            >
              Actualizar listado
            </button>
          </div>

          {categoriasQuery.isPending ? (
            <p className="text-slate-600">
              Cargando categorías...
            </p>
          ) : categoriasQuery.isError ? (
            <div role="alert" className="text-red-700">
              <p>{handleApiError(categoriasQuery.error)}</p>

              <button
                type="button"
                onClick={() => void categoriasQuery.refetch()}
                className="mt-3 font-semibold underline"
              >
                Reintentar
              </button>
            </div>
          ) : categoriasQuery.data.length === 0 ? (
            <p className="text-slate-600">
              No hay categorías activas.
            </p>
          ) : (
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
                        className="border-b border-slate-100"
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

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-600">
                  Página {tabla.getState().pagination.pageIndex + 1}{' '}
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

        <p className="text-sm text-slate-500">
          Desactivar una categoría no elimina su registro de
          PostgreSQL ni desactiva automáticamente sus productos.
        </p>
      </div>
    </main>
  )
}