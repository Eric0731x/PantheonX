import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Role, Level } from '@/types'
import api from '@/api/client'

interface AuthUser {
  member_id: string
  nickname: string
  email: string
  role: Role
  member_level: Level
  growth_value: number
  points: number
}

interface AuthStore {
  token: string | null
  user: AuthUser | null
  login: (email: string, password: string) => Promise<void>
  register: (data: { nickname: string; email: string; password: string; invite?: string }) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
  setUser: (user: AuthUser) => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,

      login: async (email, password) => {
        const res = await api.post('/auth/login', { email, password })
        const { token, member } = res.data.data
        localStorage.setItem('px_token', token)
        set({ token, user: member })
      },

      register: async (data) => {
        const res = await api.post('/auth/register', data)
        const { token, member } = res.data.data
        localStorage.setItem('px_token', token)
        set({ token, user: member })
      },

      logout: () => {
        localStorage.removeItem('px_token')
        set({ token: null, user: null })
      },

      refreshUser: async () => {
        try {
          const res = await api.get('/auth/me')
          set({ user: res.data.data })
        } catch {
          get().logout()
        }
      },

      setUser: (user) => set({ user }),
    }),
    {
      name: 'px-auth',
      partialize: (s) => ({ token: s.token, user: s.user }),
    }
  )
)
