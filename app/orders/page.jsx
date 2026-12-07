import OrdersPage from '@/components/orders-page'
import RequireSignIn from '@/components/require-sign-in'

export default async function OrdersRoute({ searchParams }) {
  return <RequireSignIn pathname="/orders" searchParams={searchParams}><OrdersPage /></RequireSignIn>
}
