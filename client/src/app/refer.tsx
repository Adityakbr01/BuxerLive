import RequireAuth from '@/modules/auth/components/RequireAuth'
import ReferScreen from '@/modules/refer/screens/refer'
export default function ReferRoute() {
  return (
    <RequireAuth>
      <ReferScreen />
    </RequireAuth>
  )
}
