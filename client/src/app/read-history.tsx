import RequireAuth from '@/modules/auth/components/RequireAuth'
import ReadHistoryScreen from '@/modules/read-history/screens/read-history'
export default function ReadHistoryRoute() {
  return (
    <RequireAuth>
      <ReadHistoryScreen />
    </RequireAuth>
  )
}
