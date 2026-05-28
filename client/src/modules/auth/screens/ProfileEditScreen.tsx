import { useState, useEffect } from 'react'
import { View, Text, TextInput, ScrollView, TouchableOpacity, Image, ActivityIndicator } from 'react-native'
import { useRouter } from 'expo-router'
import { useTheme } from '@/lib/theme'
import { useAuthStore } from '@/store/authStore'
import { useUpdateProfileMutation, useLogoutMutation } from '@/modules/auth/api/auth'
import { createStyles } from '../styles/profileEdit.styles'
import { useImageUpload } from '@/lib/hooks/useImageUpload'
import { Ionicons } from '@expo/vector-icons'

export default function ProfileEditScreen() {
  const theme = useTheme()
  const styles = createStyles(theme)
  const router = useRouter()
  const user = useAuthStore((s) => s.user)

  const [name, setName] = useState(user?.name ?? '')
  const [username, setUsername] = useState(user?.username ?? '')
  const [bio, setBio] = useState(user?.bio ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [district, setDistrict] = useState(user?.location?.district ?? '')
  const [area, setArea] = useState(user?.location?.area ?? '')
  const [avatar, setAvatar] = useState(user?.avatar ?? '')
  const [language, setLanguage] = useState<'hindi' | 'english'>(user?.preferredLanguage ?? 'hindi')
  const imageUpload = useImageUpload()

  const handlePickAvatar = async () => {
    const result = await imageUpload.pickAndUpload('/avatars')
    if (result?.url) setAvatar(result.url)
  }

  useEffect(() => {
    if (user) {
      setName(user.name ?? '')
      setUsername(user.username ?? '')
      setBio(user.bio ?? '')
      setPhone(user.phone ?? '')
      setDistrict(user.location?.district ?? '')
      setArea(user.location?.area ?? '')
      setLanguage(user.preferredLanguage ?? 'hindi')
      setAvatar(user.avatar ?? '')
    }
  }, [user])

  const updateMutation = useUpdateProfileMutation()
  const logoutMutation = useLogoutMutation()

  const handleSave = () => {
    updateMutation.mutate({
      name,
      username,
      bio,
      phone,
      location: { district, area },
      preferredLanguage: language,
      avatar: avatar || undefined,
    })
  }

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => router.replace('/(auth)/login'),
    })
  }

  const hasChanges =
    name !== user?.name ||
    username !== user?.username ||
    bio !== user?.bio ||
    phone !== user?.phone ||
    district !== user?.location?.district ||
    area !== user?.location?.area ||
    language !== user?.preferredLanguage ||
    avatar !== (user?.avatar ?? '')

  return (
    <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
      <View style={styles.container}>
        <View style={styles.avatarSection}>
          <TouchableOpacity onPress={handlePickAvatar} disabled={imageUpload.uploading}>
            {avatar ? (
              <View>
                <Image source={{ uri: avatar }} style={styles.avatar} />
                <View style={styles.avatarOverlay}>
                  {imageUpload.uploading ? (
                    <ActivityIndicator color="#FFF" size="small" />
                  ) : (
                    <Ionicons name="camera" size={20} color="#FFF" />
                  )}
                </View>
              </View>
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarInitial}>
                  {user?.name?.charAt(0)?.toUpperCase()}
                </Text>
                {imageUpload.uploading ? (
                  <ActivityIndicator color="#FFF" size="small" style={{ marginTop: 4 }} />
                ) : (
                  <Ionicons name="camera-outline" size={18} color="#999" style={{ marginTop: 4 }} />
                )}
              </View>
            )}
          </TouchableOpacity>
          <Text style={styles.name}>{user?.name}</Text>
          {user?.email && <Text style={styles.email}>{user.email}</Text>}
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{user?.role?.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={theme.neutral500}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Username</Text>
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              placeholder="@username"
              placeholderTextColor={theme.neutral500}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Bio</Text>
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              value={bio}
              onChangeText={setBio}
              placeholder="Tell us about yourself (max 150 chars)"
              placeholderTextColor={theme.neutral500}
              multiline
              maxLength={150}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Phone</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="Phone number"
              placeholderTextColor={theme.neutral500}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>District</Text>
            <TextInput
              style={styles.input}
              value={district}
              onChangeText={setDistrict}
              placeholder="Buxar"
              placeholderTextColor={theme.neutral500}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Area / Locality</Text>
            <TextInput
              style={styles.input}
              value={area}
              onChangeText={setArea}
              placeholder="Area name"
              placeholderTextColor={theme.neutral500}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Preferred Language</Text>
            <View style={styles.languageRow}>
              <TouchableOpacity
                style={[styles.langOption, language === 'hindi' && styles.langOptionActive]}
                onPress={() => setLanguage('hindi')}
              >
                <Text style={[styles.langText, language === 'hindi' && styles.langTextActive]}>
                  हिन्दी
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.langOption, language === 'english' && styles.langOptionActive]}
                onPress={() => setLanguage('english')}
              >
                <Text style={[styles.langText, language === 'english' && styles.langTextActive]}>
                  English
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Theme</Text>
            <View style={styles.languageRow}>
              <TouchableOpacity
                style={[styles.langOption, theme.mode === 'light' && styles.langOptionActive]}
                onPress={() => theme.setMode('light')}
              >
                <Text style={[styles.langText, theme.mode === 'light' && styles.langTextActive]}>
                  Light
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.langOption, theme.mode === 'dark' && styles.langOptionActive]}
                onPress={() => theme.setMode('dark')}
              >
                <Text style={[styles.langText, theme.mode === 'dark' && styles.langTextActive]}>
                  Dark
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.saveButton, (!hasChanges || updateMutation.isPending) && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={!hasChanges || updateMutation.isPending}
          >
            {updateMutation.isPending ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveText}>Save Changes</Text>
            )}
          </TouchableOpacity>

          {updateMutation.isSuccess && (
            <Text style={{ color: theme.success, textAlign: 'center', marginTop: 8, fontSize: 14 }}>
              Profile updated successfully
            </Text>
          )}

          {updateMutation.isError && (
            <Text style={{ color: theme.error, textAlign: 'center', marginTop: 8, fontSize: 14 }}>
              {updateMutation.error?.message || 'Failed to update profile'}
            </Text>
          )}

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            disabled={logoutMutation.isPending}
          >
            <Text style={styles.logoutText}>
              {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  )
}
