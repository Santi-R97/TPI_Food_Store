import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from '@tanstack/react-form'
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'

import { useCategorias } from '../../categorias/hooks/useCategorias'
import type { Categoria } from '../../categorias/types/categorias'
import { handleApiError } from '../../../shared/api/handleApiError'
import type { Producto } from '../types/productos'

import {
  useAdminProductos,
  useCrearProducto,
  useActualizarProducto,
  useActualizarStockProducto,
  useDesactivarProducto,
} from '../hooks/useAdminProductos'


const formatoPrecio = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 2,
})


// --------------------------------------------------
// PREPARAR URL DE IMAGEN
// --------------------------------------------------

function prepararImagenUrl(valor: string): string | null {
  const imagen = valor.trim()

  if (!imagen) {
    return null
  }

  // Permitir rutas locales del frontend:
  // /images/pizza.jpg
  if (imagen.startsWith('/images/')) {
    return imagen
  }

  // Convertir URLs antiguas de desarrollo
  // en rutas relativas independientes del host.
  try {
    const url = new URL(imagen)

    const esServidorLocal =
      url.hostname === 'localhost' ||
      url.hostname === '127.0.0.1'

    if (
      esServidorLocal &&
      url.pathname.startsWith('/images/')
    ) {
      return `${url.pathname}${url.search}${url.hash}`
    }
  } catch {
    // Si no es una URL absoluta, se valida abajo.
  }

  // También permitimos imágenes externas HTTPS.
  if (imagen.startsWith('https://')) {
    return imagen
  }

  throw new Error(
    'Usá una ruta como /images/pizza.jpg o una URL HTTPS válida.'
  )
}


// --------------------------------------------------
// FORMULARIO DE PRODUCTOS
// --------------------------------------------------

interface ProductoFormProps {
  producto: Producto | null
  categorias: Categoria[]
  onGuardar: (mensaje: string) => void
  onCancelar: () => void
}

function ProductoForm({
  producto,
  categorias,
  onGuardar,
  onCancelar,
}: ProductoFormProps) {
  const [error, setError] = useState('')

  const crearMutation = useCrearProducto()
  const actualizarMutation = useActualizarProducto()

  const form = useForm({
    defaultValues: {
      nombre: producto?.nombre ?? '',
      categoria_id: String(producto?.categoria_id ?? ''),
      descripcion: producto?.descripcion ?? '',
      precio_base: String(producto?.precio_base ?? ''),
      stock: String(producto?.stock ?? 0),
      disponible: producto?.disponible ?? true,
      imagen_url: producto?.imagen_url ?? '',
    },

    onSubmit: async ({ value }) => {
      setError('')

      const nombre = value.nombre.trim()
      const categoriaId = Number(value.categoria_id)
      const precio = Number(value.precio_base)
      const stock = Number(value.stock)

      if (nombre.length < 2) {
        setError('El nombre debe tener al menos 2 caracteres.')
        return
      }

      if (
        !Number.isInteger(categoriaId) ||
        categoriaId <= 0 ||
        !categorias.some((c) => c.id === categoriaId)
      ) {
        setError('Seleccioná una categoría válida.')
        return
      }

      if (
        value.precio_base.trim() === '' ||
        !Number.isFinite(precio) ||
        precio < 0
      ) {
        setError('El precio debe ser mayor o igual a cero.')
        return
      }

      if (
        value.stock.trim() === '' ||
        !Number.isInteger(stock) ||
        stock < 0
      ) {
        setError('El stock debe ser un entero mayor o igual a cero.')
        return
      }

      let imagenUrl: string | null

      try {
        imagenUrl = prepararImagenUrl(value.imagen_url)
      } catch (errorDesconocido: unknown) {
        setError(handleApiError(errorDesconocido))
        return
      }

      const datos = {
        nombre,
        categoria_id: categoriaId,
        descripcion: value.descripcion.trim() || null,
        precio_base: precio,
        stock,
        disponible: value.disponible,
        imagen_url: imagenUrl,
      }

      try {
        if (producto) {
          await actualizarMutation.mutateAsync({
            id: producto.id,
            datos,
          })

          onGuardar('Producto actualizado correctamente.')
        } else {
          await crearMutation.mutateAsync(datos)
          onGuardar('Producto creado correctamente.')
        }
      } catch (errorDesconocido: unknown) {
        setError(handleApiError(errorDesconocido))
      }
    },
  })

  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-xl font-bold text-slate-800">
        {producto ? 'Editar producto' : 'Nuevo producto'}
      </h2>

      <form
        className="grid gap-5 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault()
          event.stopPropagation()
          void form.handleSubmit()
        }}
      >
        <form.Field name="nombre">
          {(field) => (
            <div>
              <label
                htmlFor="producto-nombre"
                className="mb-2 block font-medium"
              >
                Nombre
              </label>

              <input
                id="producto-nombre"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(event.target.value)
                }
                placeholder="Nombre del producto"
                className="w-full rounded-lg border border-slate-300 p-3"
              />
            </div>
          )}
        </form.Field>

        <form.Field name="categoria_id">
          {(field) => (
            <div>
              <label
                htmlFor="producto-categoria"
                className="mb-2 block font-medium"
              >
                Categoría
              </label>

              <select
                id="producto-categoria"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 p-3"
              >
                <option value="">Seleccionar categoría</option>

                {categorias.map((categoria) => (
                  <option
                    key={categoria.id}
                    value={categoria.id}
                  >
                    {categoria.nombre}
                  </option>
                ))}
              </select>
            </div>
          )}
        </form.Field>

        <form.Field name="precio_base">
          {(field) => (
            <div>
              <label
                htmlFor="producto-precio"
                className="mb-2 block font-medium"
              >
                Precio
              </label>

              <input
                id="producto-precio"
                type="number"
                min="0"
                step="0.01"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 p-3"
              />
            </div>
          )}
        </form.Field>

        <form.Field name="stock">
          {(field) => (
            <div>
              <label
                htmlFor="producto-stock"
                className="mb-2 block font-medium"
              >
                Stock
              </label>

              <input
                id="producto-stock"
                type="number"
                min="0"
                step="1"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 p-3"
              />
            </div>
          )}
        </form.Field>

        <form.Field name="descripcion">
          {(field) => (
            <div className="sm:col-span-2">
              <label
                htmlFor="producto-descripcion"
                className="mb-2 block font-medium"
              >
                Descripción (opcional)
              </label>

              <textarea
                id="producto-descripcion"
                rows={3}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 p-3"
              />
            </div>
          )}
        </form.Field>

        <form.Field name="imagen_url">
          {(field) => (
            <div className="sm:col-span-2">
              <label
                htmlFor="producto-imagen"
                className="mb-2 block font-medium"
              >
                URL o ruta de imagen (opcional)
              </label>

              <input
                id="producto-imagen"
                type="text"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(event.target.value)
                }
                placeholder="/images/pizza.jpg"
                className="w-full rounded-lg border border-slate-300 p-3"
              />

              <p className="mt-2 text-sm text-slate-500">
                Para imágenes guardadas en public/images,
                escribí /images/nombre-del-archivo.jpg.
                Dejalo vacío para mostrar el emoji.
              </p>

              {field.state.value.startsWith('/images/') && (
                <div className="mt-3 rounded-lg bg-slate-50 p-3">
                  <p className="mb-2 text-sm text-slate-600">
                    Vista previa:
                  </p>

                  <img
                    src={field.state.value}
                    alt="Vista previa del producto"
                    className="h-32 w-44 rounded-lg object-cover"
                  />
                </div>
              )}
            </div>
          )}
        </form.Field>

        <form.Field name="disponible">
          {(field) => (
            <label className="flex items-center gap-3 sm:col-span-2">
              <input
                type="checkbox"
                checked={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(event.target.checked)
                }
                className="h-5 w-5 accent-orange-600"
              />

              Producto disponible para la venta
            </label>
          )}
        </form.Field>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-red-700 sm:col-span-2"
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
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button
                type="submit"
                disabled={!canSubmit || isSubmitting}
                className="rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
              >
                {isSubmitting
                  ? 'Guardando...'
                  : producto
                    ? 'Guardar cambios'
                    : 'Crear producto'}
              </button>

              {producto && (
                <button
                  type="button"
                  onClick={onCancelar}
                  className="rounded-lg border border-slate-300 px-5 py-3 font-semibold"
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


// --------------------------------------------------
// FORMULARIO DE STOCK
// --------------------------------------------------

interface StockFormProps {
  producto: Producto
  onGuardar: (mensaje: string) => void
  onCancelar: () => void
}

function StockForm({
  producto,
  onGuardar,
  onCancelar,
}: StockFormProps) {
  const [stock, setStock] = useState(
    String(producto.stock)
  )

  const [disponible, setDisponible] = useState(
    producto.disponible
  )

  const [error, setError] = useState('')

  const stockMutation = useActualizarStockProducto()

  async function guardarStock(): Promise<void> {
    setError('')

    const cantidad = Number(stock)

    if (
      stock.trim() === '' ||
      !Number.isInteger(cantidad) ||
      cantidad < 0
    ) {
      setError('Ingresá un stock entero mayor o igual a cero.')
      return
    }

    try {
      await stockMutation.mutateAsync({
        id: producto.id,
        datos: {
          stock: cantidad,
          disponible,
        },
      })

      onGuardar('Stock y disponibilidad actualizados.')
    } catch (errorDesconocido: unknown) {
      setError(handleApiError(errorDesconocido))
    }
  }

  return (
    <section className="rounded-2xl border border-orange-200 bg-orange-50 p-6">
      <h2 className="mb-3 text-xl font-bold">
        Actualizar stock
      </h2>

      <p className="mb-5 text-slate-600">
        Producto: <strong>{producto.nombre}</strong>
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="nuevo-stock"
            className="mb-2 block font-medium"
          >
            Cantidad en inventario
          </label>

          <input
            id="nuevo-stock"
            type="number"
            min="0"
            step="1"
            value={stock}
            onChange={(event) =>
              setStock(event.target.value)
            }
            className="w-full rounded-lg border border-slate-300 bg-white p-3"
          />
        </div>

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={disponible}
            onChange={(event) =>
              setDisponible(event.target.checked)
            }
            className="h-5 w-5 accent-orange-600"
          />

          Disponible para la venta
        </label>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-red-700">
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={stockMutation.isPending}
          onClick={() => void guardarStock()}
          className="rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
        >
          Guardar stock
        </button>

        <button
          type="button"
          onClick={onCancelar}
          className="rounded-lg border border-slate-300 bg-white px-5 py-3 font-semibold"
        >
          Cancelar
        </button>
      </div>
    </section>
  )
}


// --------------------------------------------------
// PÁGINA DE ADMINISTRACIÓN DE PRODUCTOS
// --------------------------------------------------

export default function AdminProductosPage() {
  const productosQuery = useAdminProductos()
  const categoriasQuery = useCategorias()
  const desactivarMutation = useDesactivarProducto()

  const [productoEditando, setProductoEditando] =
    useState<Producto | null>(null)

  const [productoStock, setProductoStock] =
    useState<Producto | null>(null)

  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  function guardarCorrectamente(texto: string): void {
    setMensaje(texto)
    setError('')
    setProductoEditando(null)
    setProductoStock(null)
  }

  async function confirmarDesactivacion(
    producto: Producto
  ): Promise<void> {
    if (
      !window.confirm(
        `¿Querés desactivar "${producto.nombre}"?`
      )
    ) {
      return
    }

    setMensaje('')
    setError('')

    try {
      await desactivarMutation.mutateAsync(producto.id)

      setProductoEditando(null)
      setProductoStock(null)

      setMensaje(
        `El producto "${producto.nombre}" fue desactivado.`
      )
    } catch (errorDesconocido: unknown) {
      setError(handleApiError(errorDesconocido))
    }
  }

  const columnas = useMemo<ColumnDef<Producto>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'ID',
      },
      {
        accessorKey: 'nombre',
        header: 'Producto',
      },
      {
        id: 'categoria',
        header: 'Categoría',
        cell: ({ row }) =>
          row.original.categoria.nombre,
      },
      {
        accessorKey: 'precio_base',
        header: 'Precio',
        cell: ({ row }) =>
          formatoPrecio.format(
            row.original.precio_base
          ),
      },
      {
        accessorKey: 'stock',
        header: 'Stock',
      },
      {
        id: 'disponible',
        header: 'Disponibilidad',
        cell: ({ row }) => (
          <span
            className={
              row.original.disponible
                ? 'font-semibold text-green-700'
                : 'font-semibold text-red-700'
            }
          >
            {row.original.disponible
              ? 'Disponible'
              : 'No disponible'}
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
                setProductoEditando(row.original)
                setProductoStock(null)
                setMensaje('')
                setError('')
              }}
              className="rounded-lg bg-blue-50 px-3 py-2 font-semibold text-blue-700"
            >
              Editar
            </button>

            <button
              type="button"
              onClick={() => {
                setProductoStock(row.original)
                setProductoEditando(null)
                setMensaje('')
                setError('')
              }}
              className="rounded-lg bg-amber-50 px-3 py-2 font-semibold text-amber-800"
            >
              Stock
            </button>

            <button
              type="button"
              disabled={desactivarMutation.isPending}
              onClick={() =>
                void confirmarDesactivacion(row.original)
              }
              className="rounded-lg bg-red-50 px-3 py-2 font-semibold text-red-700 disabled:opacity-50"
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
    data: productosQuery.data?.items ?? [],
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
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-5 py-5">
          <Link
            to="/admin/resumen"
            className="text-2xl font-bold text-orange-600"
          >
            🍔 Food Store
          </Link>

          <Link
            to="/"
            className="font-semibold text-orange-600"
          >
            Catálogo
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-7 px-5 py-9">
        <section>
          <p className="mb-2 text-sm font-semibold uppercase text-orange-600">
            Administración
          </p>

          <h1 className="text-3xl font-bold text-slate-800">
            Gestión de productos
          </h1>

          <p className="mt-2 text-slate-600">
            Administrá productos, precios, imágenes,
            stock y disponibilidad.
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

        {categoriasQuery.isPending ? (
          <p className="rounded-xl bg-white p-6">
            Cargando categorías...
          </p>
        ) : categoriasQuery.isError ? (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-6 text-red-700"
          >
            No se pudieron cargar las categorías.
          </p>
        ) : (
          <ProductoForm
            key={productoEditando?.id ?? 'nuevo'}
            producto={productoEditando}
            categorias={categoriasQuery.data}
            onGuardar={guardarCorrectamente}
            onCancelar={() => setProductoEditando(null)}
          />
        )}

        {productoStock && (
          <StockForm
            key={productoStock.id}
            producto={productoStock}
            onGuardar={guardarCorrectamente}
            onCancelar={() => setProductoStock(null)}
          />
        )}

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-slate-800">
              Productos activos
            </h2>

            <button
              type="button"
              disabled={productosQuery.isFetching}
              onClick={() => void productosQuery.refetch()}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50"
            >
              Actualizar listado
            </button>
          </div>

          {productosQuery.isPending ? (
            <p>Cargando productos...</p>
          ) : productosQuery.isError ? (
            <div
              role="alert"
              className="text-red-700"
            >
              <p>
                {handleApiError(productosQuery.error)}
              </p>

              <button
                type="button"
                onClick={() =>
                  void productosQuery.refetch()
                }
                className="mt-3 font-semibold underline"
              >
                Reintentar
              </button>
            </div>
          ) : productosQuery.data.items.length === 0 ? (
            <p className="text-slate-600">
              No hay productos activos.
            </p>
          ) : (
            <>
              <p className="mb-4 text-sm text-slate-500">
                Total de productos activos:{' '}
                {productosQuery.data.total}
              </p>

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

              <div className="mt-5 flex items-center justify-between gap-3">
                <span className="text-sm text-slate-600">
                  Página{' '}
                  {tabla.getState().pagination.pageIndex + 1}{' '}
                  de {tabla.getPageCount()}
                </span>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={!tabla.getCanPreviousPage()}
                    onClick={() => tabla.previousPage()}
                    className="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-40"
                  >
                    Anterior
                  </button>

                  <button
                    type="button"
                    disabled={!tabla.getCanNextPage()}
                    onClick={() => tabla.nextPage()}
                    className="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-40"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        <p className="text-sm text-slate-500">
          Las imágenes se sirven desde frontend/public/images.
          Los productos desactivados se conservan en PostgreSQL.
        </p>
      </div>
    </main>
  )
}