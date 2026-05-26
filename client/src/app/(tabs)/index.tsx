import { View, Text } from 'react-native'
import { useTheme } from '@/lib/theme'

export default function HomeTab() {
  const { bg, text, primary } = useTheme()

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: bg }}>
      <Text style={{ fontSize: 24, fontWeight: '700', color: primary }}>BuxarLive</Text>
      <Text style={{ marginTop: 8, color: text }}>Home Feed</Text>
    </View>
  )
}
