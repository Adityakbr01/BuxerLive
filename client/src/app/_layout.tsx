import { useEffect } from 'react'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { ThemeProvider } from '@/lib/theme'
import { useAuthStore } from '@/store/authStore'
import { useAuthNavigation } from '@/modules/auth/hooks/useAuth'

function AuthGuard({ children }: { children: React.ReactNode }) {
  const hydrate = useAuthStore((s) => s.hydrate)
  const { redirect, isLoading } = useAuthNavigation()

  useEffect(() => { hydrate() }, [])
  useEffect(() => { redirect() }, [redirect])

  if (isLoading) {
    return null
  }

  return <>{children}</>
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AuthGuard>
          <StatusBar style="auto" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
          </Stack>
        </AuthGuard>
      </ThemeProvider>
    </GestureHandlerRootView>
  )
}
