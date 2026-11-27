import { Navigate, Outlet } from 'react-router-dom'

import { useAuthStore } from '../store/authStore'

import type { RolUsuario } from '../features/auth/types/auth'


interface ProtectedRouteProps {
  rolesPermitidos?: RolUsuario[]
}


export default function ProtectedRoute({
  rolesPermitidos,
}: ProtectedRouteProps) {
  const usuario = useAuthStore((state) => state.usuario)
  const cargando = useAuthStore((state) => state.cargando)

  if (cargando) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-lg text-slate-600">
          Verificando sesión...
        </p>
      </main>
    )
  }

  if (!usuario) {
    return <Navigate to="/login" replace />
  }

  if (
    rolesPermitidos &&
    !rolesPermitidos.includes(usuario.role)
  ) {
    return <Navigate to="/unauthorized" replace />
  }

  return <Outlet />
}