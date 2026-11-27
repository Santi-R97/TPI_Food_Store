import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import {
  getCurrentUser,
  loginRequest,
  logoutRequest,
} from '../features/auth/api/auth'

import type {
  LoginCredentials,
  UsuarioPublic,
} from '../features/auth/types/auth'

import {
  setSessionExpiredHandler,
} from '../shared/api/axiosInstance'

import { queryClient } from '../shared/api/queryClient'


interface AuthState {
  usuario: UsuarioPublic | null
  cargando: boolean

  login: (
    credentials: LoginCredentials
  ) => Promise<void>

  logout: () => Promise<void>

  checkSession: () => Promise<void>

  clearSession: () => void
}


export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      usuario: null,
      cargando: true,

      // ---------------------------------------
      // INICIAR SESIÓN
      // ---------------------------------------

      login: async (credentials) => {
        set({ cargando: true })

        try {
          await loginRequest(credentials)

          // El JWT queda en la cookie HttpOnly.
          // Solo recuperamos los datos públicos.
          const usuario = await getCurrentUser()

          queryClient.clear()

          set({
            usuario,
            cargando: false,
          })
        } catch (error) {
          set({
            usuario: null,
            cargando: false,
          })

          throw error
        }
      },

      // ---------------------------------------
      // CERRAR SESIÓN
      // ---------------------------------------

      logout: async () => {
        try {
          await logoutRequest()
        } finally {
          queryClient.clear()

          set({
            usuario: null,
            cargando: false,
          })
        }
      },

      // ---------------------------------------
      // COMPROBAR SESIÓN AL INICIAR
      // ---------------------------------------

      checkSession: async () => {
        set({ cargando: true })

        try {
          const usuario = await getCurrentUser()

          set({
            usuario,
            cargando: false,
          })
        } catch {
          queryClient.clear()

          set({
            usuario: null,
            cargando: false,
          })
        }
      },

      // ---------------------------------------
      // LIMPIAR SESIÓN
      // ---------------------------------------

      clearSession: () => {
        queryClient.clear()

        set({
          usuario: null,
          cargando: false,
        })
      },
    }),
    {
      name: 'foodstore-auth',

      // Nunca persistimos el JWT.
      // Tampoco persistimos el estado de carga.
      partialize: (state) => ({
        usuario: state.usuario,
      }),
    }
  )
)


// ---------------------------------------------
// CONECTAR INTERCEPTOR CON ZUSTAND
// ---------------------------------------------

setSessionExpiredHandler(() => {
  useAuthStore.getState().clearSession()
})