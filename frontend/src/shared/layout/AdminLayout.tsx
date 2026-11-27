import { useState } from 'react'
import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
} from 'react-router-dom'

import { useAuthStore } from '../../store/authStore'
import { handleApiError } from '../api/handleApiError'

import './AdminLayout.css'


const enlaces = [
  {
    to: '/admin/resumen',
    nombre: 'Resumen',
    icono: '📊',
  },
  {
    to: '/admin/categorias',
    nombre: 'Categorías',
    icono: '🏷️',
  },
  {
    to: '/admin/productos',
    nombre: 'Productos',
    icono: '📦',
  },
  {
    to: '/admin/pedidos',
    nombre: 'Pedidos',
    icono: '📋',
  },
  {
    to: '/admin/usuarios',
    nombre: 'Usuarios',
    icono: '👥',
  },
]


export default function AdminLayout() {
  const navigate = useNavigate()

  const usuario = useAuthStore(
    (state) => state.usuario
  )

  const logout = useAuthStore(
    (state) => state.logout
  )

  const [cerrandoSesion, setCerrandoSesion] =
    useState(false)

  const [error, setError] = useState('')


  async function cerrarSesion(): Promise<void> {
    setError('')
    setCerrandoSesion(true)

    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (errorDesconocido: unknown) {
      setError(handleApiError(errorDesconocido))
      navigate('/login', { replace: true })
    } finally {
      setCerrandoSesion(false)
    }
  }


  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/admin/resumen"
              className="text-2xl font-bold text-orange-600"
            >
              🍔 Food Store
            </Link>

            <div className="flex flex-wrap items-center gap-4">
              <div className="text-sm text-slate-600">
                <p className="font-semibold">
                  {usuario?.full_name ?? 'Administrador'}
                </p>

                <p>Panel de administración</p>
              </div>

              <Link
                to="/"
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Ver catálogo
              </Link>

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
            </div>
          </div>

          <nav
            aria-label="Menú de administración"
            className="mt-6 flex flex-wrap gap-2"
          >
            {enlaces.map((enlace) => (
              <NavLink
                key={enlace.to}
                to={enlace.to}
                end
                className={({ isActive }) =>
                  isActive
                    ? 'flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-3 text-sm font-semibold text-white'
                    : 'flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-orange-50 hover:text-orange-700'
                }
              >
                <span aria-hidden="true">
                  {enlace.icono}
                </span>

                {enlace.nombre}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="mx-auto mt-5 max-w-6xl rounded-lg bg-red-50 p-4 text-red-700"
        >
          {error}
        </div>
      )}

      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  )
}