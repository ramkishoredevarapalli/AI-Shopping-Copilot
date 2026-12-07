import ProductDetailsPage from '@/components/product-details-page'
import RequireSignIn from '@/components/require-sign-in'

export default async function ProductDetailsRoute({ searchParams }) {
  return <RequireSignIn pathname="/product-details" searchParams={searchParams}><ProductDetailsPage /></RequireSignIn>
}
