import { Link } from 'react-router-dom'

import { useCartStore } from '../../../store/cartStore'

import type { Producto } from '../types/productos'


interface ProductoCardProps {
  producto: Producto
}


const formatoPrecio = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 2,
})


// ---------------------------------------------
// OBTENER IMAGEN DEL PRODUCTO
// ---------------------------------------------

function obtenerImagenProducto(
  producto: Producto
): string | null {
  const imagenGuardada = producto.imagen_url?.trim()

  if (imagenGuardada) {
    // Las rutas relativas funcionan en cualquier
    // computadora que ejecute el frontend.
    if (imagenGuardada.startsWith('/')) {
      return imagenGuardada
    }

    // Convertir URLs locales antiguas a rutas
    // independientes de localhost:5173.
    try {
      const url = new URL(imagenGuardada)

      if (
        (url.hostname === 'localhost' ||
          url.hostname === '127.0.0.1') &&
        url.pathname.startsWith('/images/')
      ) {
        return url.pathname
      }
    } catch {
      // Si no es una URL absoluta, se devuelve
      // la ruta original.
    }

    return imagenGuardada
  }

  // Imágenes predeterminadas para los productos
  // que no tienen imagen_url en PostgreSQL.
  const categoria = producto.categoria.nombre.toLowerCase()

  if (categoria.includes('hamburgues')) {
    return '/images/hamburguesa-clasica.jpg'
  }

  if (categoria.includes('pizza')) {
    return '/images/pizza.jpg'
  }

  // Las bebidas conservan el emoji.
  return null
}


// ---------------------------------------------
// TARJETA DE PRODUCTO
// ---------------------------------------------

export default function ProductoCard({
  producto,
}: ProductoCardProps) {
  const agregar = useCartStore(
    (state) => state.agregar
  )

  const cantidadEnCarrito = useCartStore((state) =>
    state.items.find(
      (item) => item.producto_id === producto.id
    )?.cantidad ?? 0
  )

  const puedeComprarse =
    producto.activo &&
    producto.disponible &&
    producto.stock > 0

  const alcanzoLimite =
    cantidadEnCarrito >= producto.stock

  const botonDeshabilitado =
    !puedeComprarse || alcanzoLimite

  const imagenProducto = obtenerImagenProducto(producto)

  function agregarAlCarrito(): void {
    agregar({
      ...producto,
      imagen_url: imagenProducto,
    })
  }

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="flex h-48 items-center justify-center bg-orange-50">
        {imagenProducto ? (
          <img
            src={imagenProducto}
            alt={producto.nombre}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <span
            className="text-6xl"
            aria-hidden="true"
          >
            🍽️
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-orange-600">
          {producto.categoria.nombre}
        </p>

        <h2 className="text-xl font-bold text-slate-800">
          {producto.nombre}
        </h2>

        <p className="mt-2 min-h-12 text-sm text-slate-600">
          {producto.descripcion ||
            'Producto de nuestro catálogo.'}
        </p>

        <p className="mt-4 text-2xl font-bold text-orange-600">
          {formatoPrecio.format(producto.precio_base)}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm text-slate-500">
            Stock: {producto.stock}
          </span>

          <span
            className={
              puedeComprarse
                ? 'rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700'
                : 'rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700'
            }
          >
            {puedeComprarse
              ? 'Disponible'
              : 'No disponible'}
          </span>
        </div>

        {cantidadEnCarrito > 0 && (
          <p className="mt-3 text-sm font-medium text-green-700">
            En el carrito: {cantidadEnCarrito}
          </p>
        )}

        <button
          type="button"
          disabled={botonDeshabilitado}
          onClick={agregarAlCarrito}
          className="mt-5 w-full rounded-lg bg-orange-600 px-4 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
        >
          {!puedeComprarse
            ? 'No disponible'
            : alcanzoLimite
              ? 'Límite de stock alcanzado'
              : 'Agregar al carrito'}
        </button>

        <Link
          to="/carrito"
          className="mt-3 block text-center text-sm font-semibold text-orange-600 hover:underline"
        >
          Ver carrito
        </Link>
      </div>
    </article>
  )
}