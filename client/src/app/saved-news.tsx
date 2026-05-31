import RequireAuth from '@/modules/auth/components/RequireAuth'
import SavedNewsScreen from '@/modules/saved-news/screens/saved-news'
export default function SavedNewsRoute() {
  return (
    <RequireAuth>
      <SavedNewsScreen />
    </RequireAuth>
  )
}
