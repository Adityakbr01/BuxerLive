import RequireAuth from '@/modules/auth/components/RequireAuth'
import NotificationsScreen from '@/modules/notifications/screens/notifications'
export default function NotificationsRoute() {
  return (
    <RequireAuth>
      <NotificationsScreen />
    </RequireAuth>
  )
}
