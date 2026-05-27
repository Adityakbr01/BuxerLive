import { View, Text, Image, TouchableOpacity } from 'react-native'
import { useTheme } from '@/lib/theme'
import { useAuthStore } from '@/store/authStore'
import { useLogoutMutation } from '@/modules/auth/api/auth'

export default function HomeTab() {
  const { bg, text, textSecondary, primary, border } = useTheme()
  const user = useAuthStore((s) => s.user)
  const logoutMutation = useLogoutMutation()

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 60 }}>
        {user ? (
          <View style={{ alignItems: 'center', gap: 12 }}>
            {user.avatar ? (
              <Image
                source={{ uri: user.avatar }}
                style={{ width: 80, height: 80, borderRadius: 40 }}
              />
            ) : (
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  backgroundColor: primary + '20',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 32, color: primary }}>
                  {user.name?.charAt(0)?.toUpperCase()}
                </Text>
              </View>
            )}
            <Text style={{ fontSize: 24, fontWeight: '700', color: text }}>
              {user.name}
            </Text>
            {user.email ? (
              <Text style={{ fontSize: 14, color: textSecondary }}>{user.email}</Text>
            ) : null}
            <View
              style={{
                flexDirection: 'row',
                gap: 8,
                marginTop: 4,
              }}
            >
              <View
                style={{
                  backgroundColor: primary + '15',
                  paddingHorizontal: 12,
                  paddingVertical: 4,
                  borderRadius: 12,
                }}
              >
                <Text style={{ fontSize: 12, color: primary, fontWeight: '600' }}>
                  {user.role?.toUpperCase()}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              style={{
                marginTop: 24,
                paddingHorizontal: 32,
                paddingVertical: 12,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: border,
                opacity: logoutMutation.isPending ? 0.5 : 1,
              }}
            >
              <Text style={{ color: text, fontSize: 15, fontWeight: '600' }}>
                {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 18, color: textSecondary }}>Loading...</Text>
          </View>
        )}
      </View>
    </View>
  )
}
