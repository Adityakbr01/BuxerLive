import RequireAuth from '@/modules/auth/components/RequireAuth'
import ManageNewsScreen from '@/modules/manage-news/screens/manage-news'
export default function ManageNewsRoute() {
  return (
    <RequireAuth>
      <ManageNewsScreen />
    </RequireAuth>
  )
}
