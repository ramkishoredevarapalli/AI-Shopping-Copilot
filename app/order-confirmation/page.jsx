import { Suspense } from 'react'
import OrderInvoicePage from '@/components/order-invoice-page'
import RequireSignIn from '@/components/require-sign-in'

export default async function OrderConfirmationRoute({ searchParams }) {
  return <RequireSignIn pathname="/order-confirmation" searchParams={searchParams}><Suspense fallback={<div className="catalog-loading" role="status">Loading your order…</div>}>
    <OrderInvoicePage />
  </Suspense></RequireSignIn>
}
