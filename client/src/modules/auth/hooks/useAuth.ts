import { useCallback } from 'react'
import { useRouter, usePathname } from 'expo-router'
import { useAuthStore } from '@/store/authStore'

export function useAuthNavigation() {
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated, isLoading } = useAuthStore()

  const redirect = useCallback(() => {
    if (isLoading) return

    const inAuthGroup = pathname.startsWith('/login')

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/login' as any)
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/' as any)
    }
  }, [isAuthenticated, isLoading, pathname, router])

  return { isAuthenticated, isLoading, redirect }
}
