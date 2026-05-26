import { create } from 'zustand'
import api from '@/lib/api'
import { getToken, setTokens, clearTokens } from '@/lib/storage'

interface User {
  _id: string
  name: string
  email?: string
  avatar?: string
  role: string
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  setUser: (user: User | null) => void
  login: (token: string, refreshToken: string, user: User) => void
  logout: () => void
  hydrate: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  login: (token, refreshToken, user) => {
    setTokens(token, refreshToken)
    set({ user, isAuthenticated: true, isLoading: false })
  },

  logout: () => {
    clearTokens()
    set({ user: null, isAuthenticated: false, isLoading: false })
    api.post('/auth/logout').catch(() => {})
  },

  hydrate: async () => {
    const token = getToken()
    if (!token) {
      set({ isLoading: false })
      return
    }
    try {
      const { data } = await api.get('/auth/me')
      const user = data.data ?? data
      set({ user, isAuthenticated: true, isLoading: false })
    } catch {
      clearTokens()
      set({ user: null, isAuthenticated: false, isLoading: false })
    }
  },
}))
