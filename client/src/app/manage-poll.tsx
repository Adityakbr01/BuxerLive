import RequireAuth from '@/modules/auth/components/RequireAuth'
import ManagePollScreen from '@/modules/manage-poll/screens/manage-poll'
export default function ManagePollRoute() {
  return (
    <RequireAuth>
      <ManagePollScreen />
    </RequireAuth>
  )
}
