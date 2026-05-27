import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import { useAuthStore } from '@/store/authStore'

export function useGoogleLoginMutation() {
  const login = useAuthStore((s) => s.login)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (idToken: string) => {
      const { data } = await api.post('/auth/google/mobile', { idToken })
      return data.data ?? data
    },
    onSuccess: (result) => {
      login(result.token, result.refreshToken, result.user)
      queryClient.setQueryData(['profile'], result.user)
    },
  })
}

export function useProfileQuery() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await api.get('/auth/me')
      return data.data ?? data
    },
    retry: false,
  })
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (profileData: Record<string, unknown>) => {
      const { data } = await api.put('/auth/profile', profileData)
      return data.data ?? data
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(['profile'], updatedUser)
      const store = useAuthStore.getState()
      if (store.user) {
        store.setUser({ ...store.user, ...updatedUser })
      }
    },
  })
}

export function useLogoutMutation() {
  const logout = useAuthStore((s) => s.logout)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await api.post('/auth/logout')
    },
    onSettled: () => {
      logout()
      queryClient.removeQueries({ queryKey: ['profile'] })
    },
  })
}

export function useTestLoginMutation() {
  const login = useAuthStore((s) => s.login)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (role: 'user' | 'admin' | 'superadmin') => {
      const { data } = await api.post('/auth/test-login', { role })
      return data.data ?? data
    },
    onSuccess: (result) => {
      login(result.token, result.refreshToken, result.user)
      queryClient.setQueryData(['profile'], result.user)
    },
  })
}
