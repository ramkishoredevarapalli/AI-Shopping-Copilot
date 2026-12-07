import CheckoutPage from '@/components/checkout-page'
import RequireSignIn from '@/components/require-sign-in'

export default async function CheckoutRoute({ searchParams }) {
  return <RequireSignIn pathname="/checkout" searchParams={searchParams}><CheckoutPage /></RequireSignIn>
}
