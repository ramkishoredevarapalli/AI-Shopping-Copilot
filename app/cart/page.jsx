import CartPage from '@/components/cart-page'
import RequireSignIn from '@/components/require-sign-in'

export default async function CartRoute({ searchParams }) {
  return <RequireSignIn pathname="/cart" searchParams={searchParams}><CartPage /></RequireSignIn>
}
