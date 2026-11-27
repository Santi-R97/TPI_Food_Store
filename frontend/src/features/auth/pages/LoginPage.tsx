import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from '@tanstack/react-form'

import { useAuthStore } from '../../../store/authStore'
import { handleApiError } from '../../../shared/api/handleApiError'


export default function LoginPage() {
  const navigate = useNavigate()

  const login = useAuthStore((state) => state.login)
  const usuario = useAuthStore((state) => state.usuario)

  const [error, setError] = useState('')

  const form = useForm({
    defaultValues: {
      username: '',
      password: '',
    },

    onSubmit: async ({ value }) => {
      setError('')

      try {
        await login(value)

        const usuarioActual = useAuthStore.getState().usuario

        if (usuarioActual?.role === 'admin') {
          navigate('/admin/resumen', { replace: true })
        } else {
          navigate('/', { replace: true })
        }
      } catch (errorDesconocido: unknown) {
        setError(handleApiError(errorDesconocido))
      }
    },
  })

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-5">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <div className="mb-5 text-center">
          <div className="text-5xl">🍔</div>

          <h1 className="mt-3 text-3xl font-bold text-orange-600">
            Food Store
          </h1>

          <p className="mt-2 text-slate-600">
            Iniciar sesión
          </p>
        </div>

        {usuario && (
          <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            Ya existe una sesión iniciada.
          </p>
        )}

        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <form.Field
            name="username"
            validators={{
              onBlur: ({ value }) =>
                value.trim().length === 0
                  ? 'Ingresá tu nombre de usuario'
                  : undefined,
            }}
          >
            {(field) => (
              <div>
                <label
                  htmlFor={field.name}
                  className="mb-2 block font-medium text-slate-700"
                >
                  Usuario
                </label>

                <input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) =>
                    field.handleChange(event.target.value)
                  }
                  placeholder="Ingresá tu usuario"
                  autoComplete="username"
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

          <form.Field
            name="password"
            validators={{
              onBlur: ({ value }) =>
                value.length === 0
                  ? 'Ingresá tu contraseña'
                  : undefined,
            }}
          >
            {(field) => (
              <div>
                <label
                  htmlFor={field.name}
                  className="mb-2 block font-medium text-slate-700"
                >
                  Contraseña
                </label>

                <input
                  id={field.name}
                  name={field.name}
                  type="password"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) =>
                    field.handleChange(event.target.value)
                  }
                  placeholder="Ingresá tu contraseña"
                  autoComplete="current-password"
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

          {error && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form.Subscribe
            selector={(state) => ({
              canSubmit: state.canSubmit,
              isSubmitting: state.isSubmitting,
            })}
          >
            {({ canSubmit, isSubmitting }) => (
              <button
                type="submit"
                disabled={!canSubmit || isSubmitting}
                className="w-full rounded-lg bg-orange-600 p-3 font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting
                  ? 'Iniciando sesión...'
                  : 'Iniciar sesión'}
              </button>
            )}
          </form.Subscribe>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          ¿No tenés una cuenta?{' '}
          <Link
            to="/register"
            className="font-semibold text-orange-600 hover:underline"
          >
            Registrate
          </Link>
        </p>

        <p className="mt-4 text-center">
          <Link
            to="/"
            className="text-sm text-slate-500 hover:underline"
          >
            Volver al catálogo
          </Link>
        </p>
      </section>
    </main>
  )
}