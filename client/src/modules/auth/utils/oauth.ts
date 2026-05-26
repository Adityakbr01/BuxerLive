import { useState } from 'react'
import * as WebBrowser from 'expo-web-browser'
import * as Google from 'expo-auth-session/providers/google'
import { Platform } from 'react-native'
import api from '@/lib/api'
import { useAuthStore } from '@/store/authStore'

WebBrowser.maybeCompleteAuthSession()

export function useGoogleSignIn() {
  const login = useAuthStore((s) => s.login)
  const [isLoggingIn, setIsLoggingIn] = useState(false)

  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  })

  async function signIn() {
    if (Platform.OS === 'web') {
      window.location.href = `${api.defaults.baseURL}/auth/google`
      return
    }

    // If the request isn't ready, let the user know it is preparing
    if (!request) {
      console.warn('Google sign-in is initializing, please try again in a moment.')
      return
    }

    setIsLoggingIn(true)
    try {
      const result = await promptAsync()
      if (result.type !== 'success' || !result.authentication?.accessToken) {
        throw new Error('Google sign in cancelled')
      }

      const { data: res } = await api.post('/auth/google/mobile', {
        accessToken: result.authentication.accessToken,
      })

      const { user, token, refreshToken } = res.data ?? res
      login(token, refreshToken, user)
    } catch (err) {
      console.error('Google sign in error:', err)
    } finally {
      setIsLoggingIn(false)
    }
  }

  return { signIn, isLoading: isLoggingIn, isReady: !!request }
}
