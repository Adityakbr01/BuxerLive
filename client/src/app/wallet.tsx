import RequireAuth from '@/modules/auth/components/RequireAuth'
import WalletScreen from '@/modules/wallet/screens/wallet'
export default function WalletRoute() {
  return (
    <RequireAuth>
      <WalletScreen />
    </RequireAuth>
  )
}
