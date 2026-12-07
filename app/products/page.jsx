import { Suspense } from 'react'
import ProductListing from '@/components/product-listing'
import RequireSignIn from '@/components/require-sign-in'

export default async function ProductsPage({ searchParams }) {
  return <RequireSignIn pathname="/products" searchParams={searchParams}><Suspense fallback={<main className="inner-page"><div className="catalog-loading" role="status">Loading phones…</div></main>}><ProductListing /></Suspense></RequireSignIn>
}
