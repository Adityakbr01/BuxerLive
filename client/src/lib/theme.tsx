import { createContext, useContext, useState, useMemo, useEffect, type ReactNode } from 'react'
import { useColorScheme } from 'react-native'
import { colors, lightColors, darkColors } from '@/constants/tokens'

export type ThemeMode = 'light' | 'dark'

export interface Theme {
  mode: ThemeMode
  toggle: () => void
  setMode: (m: ThemeMode) => void
  bg: string
  bgCard: string
  bgSurface: string
  text: string
  textSecondary: string
  border: string
  primary: string
  primaryLight: string
  error: string
  success: string
  warning: string
  neutral50: string
  neutral100: string
  neutral200: string
  neutral300: string
  neutral500: string
  neutral700: string
}

const ThemeContext = createContext<Theme | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme()
  const [mode, setMode] = useState<ThemeMode>(system === 'dark' ? 'dark' : 'light')

  useEffect(() => {
    if (system === 'dark' || system === 'light') setMode(system)
  }, [system])

  const theme = useMemo<Theme>(() => {
    const palette = mode === 'dark' ? darkColors : lightColors
    return {
      mode,
      toggle: () => setMode((m) => (m === 'light' ? 'dark' : 'light')),
      setMode,
      bg: palette.bgPrimary,
      bgCard: palette.bgCard,
      bgSurface: palette.bgSurface,
      text: palette.textPrimary,
      textSecondary: palette.textSecondary,
      border: palette.border,
      primary: colors.primary500,
      primaryLight: colors.primary50,
      error: colors.error,
      success: colors.success,
      warning: colors.warning,
      neutral50: colors.neutral50,
      neutral100: colors.neutral100,
      neutral200: colors.neutral200,
      neutral300: colors.neutral300,
      neutral500: colors.neutral500,
      neutral700: colors.neutral700,
    }
  }, [mode])

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be inside ThemeProvider')
  return ctx
}
