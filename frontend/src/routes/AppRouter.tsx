import {
  BrowserRouter,
  Link,
  Route,
  Routes,
} from 'react-router-dom'

import LoginPage from '../features/auth/pages/LoginPage'
import RegisterPage from '../features/auth/pages/RegisterPage'
import UnauthorizedPage from '../features/auth/pages/UnauthorizedPage'

import CatalogoPage from '../features/productos/pages/CatalogoPage'
import AdminProductosPage from '../features/productos/pages/AdminProductosPage'

import AdminCategoriasPage from '../features/categorias/pages/AdminCategoriasPage'

import CarritoPage from '../features/pedidos/pages/CarritoPage'
import CheckoutPage from '../features/pedidos/pages/CheckoutPage'
import MisPedidosPage from '../features/pedidos/pages/MisPedidosPage'
import AdminResumenPage from '../features/pedidos/pages/AdminResumenPage'
import AdminPedidosPage from '../features/pedidos/pages/AdminPedidosPage'

import AdminUsuariosPage from '../features/usuarios/pages/AdminUsuariosPage'

import AdminLayout from '../shared/layout/AdminLayout'

import ProtectedRoute from './ProtectedRoute'


// ---------------------------------------------
// PÁGINA NO ENCONTRADA
// ---------------------------------------------

function PaginaNoEncontrada() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <section className="rounded-xl bg-white p-8 text-center shadow">
        <h1 className="mb-4 text-2xl font-bold">
          Página no encontrada
        </h1>

        <Link
          to="/"
          className="font-semibold text-orange-600 hover:underline"
        >
          Volver al catálogo
        </Link>
      </section>
    </main>
  )
}


// ---------------------------------------------
// ROUTER PRINCIPAL
// ---------------------------------------------

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* RUTAS PÚBLICAS */}

        <Route
          path="/"
          element={<CatalogoPage />}
        />

        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/register"
          element={<RegisterPage />}
        />

        <Route
          path="/unauthorized"
          element={<UnauthorizedPage />}
        />

        <Route
          path="/carrito"
          element={<CarritoPage />}
        />

        {/* RUTAS CON SESIÓN */}

        <Route element={<ProtectedRoute />}>
          <Route
            path="/checkout"
            element={<CheckoutPage />}
          />

          <Route
            path="/mis-pedidos"
            element={<MisPedidosPage />}
          />
        </Route>

        {/* RUTAS ADMINISTRATIVAS PROTEGIDAS */}

        <Route
          element={
            <ProtectedRoute
              rolesPermitidos={['admin']}
            />
          }
        >
          {/* MENÚ COMPARTIDO DEL ADMINISTRADOR */}

          <Route element={<AdminLayout />}>
            <Route
              path="/admin/resumen"
              element={<AdminResumenPage />}
            />

            <Route
              path="/admin/categorias"
              element={<AdminCategoriasPage />}
            />

            <Route
              path="/admin/productos"
              element={<AdminProductosPage />}
            />

            <Route
              path="/admin/pedidos"
              element={<AdminPedidosPage />}
            />

            <Route
              path="/admin/usuarios"
              element={<AdminUsuariosPage />}
            />
          </Route>
        </Route>

        {/* RUTA NO ENCONTRADA */}

        <Route
          path="*"
          element={<PaginaNoEncontrada />}
        />
      </Routes>
    </BrowserRouter>
  )
}