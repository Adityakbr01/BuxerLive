import RequireAuth from '@/modules/auth/components/RequireAuth'
import ManagementDashboard from '@/modules/management/screens/management-dashboard'
export default function ManagementDashboardRoute() {
  return (
    <RequireAuth>
      <ManagementDashboard />
    </RequireAuth>
  )
}
