import RequireAuth from '@/modules/auth/components/RequireAuth'
import ProfileEditScreen from '@/modules/auth/screens/ProfileEditScreen'
export default function EditProfileRoute() {
  return (
    <RequireAuth>
      <ProfileEditScreen />
    </RequireAuth>
  )
}
