import { Link } from 'react-router-dom'

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-5">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
        <div className="mb-4 text-5xl">🔒</div>

        <h1 className="mb-3 text-2xl font-bold text-red-600">
          Acceso no autorizado
        </h1>

        <p className="mb-6 text-slate-600">
          No tenés permisos para acceder a esta sección
          de Food Store.
        </p>

        <Link
          to="/"
          className="inline-block rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700"
        >
          Volver al inicio
        </Link>
      </section>
    </main>
  )
}