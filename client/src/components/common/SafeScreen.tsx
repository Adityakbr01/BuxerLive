import React from 'react'
import { SafeAreaView, type SafeAreaViewProps } from 'react-native-safe-area-context'
import { useTheme } from '@/lib/theme'
import { StyleSheet } from 'react-native'

interface SafeScreenProps extends SafeAreaViewProps {
  children: React.ReactNode
}

export default function SafeScreen({ children, style, ...props }: SafeScreenProps) {
  const { bg } = useTheme()

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }, style]} {...props}>
      {children}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})
