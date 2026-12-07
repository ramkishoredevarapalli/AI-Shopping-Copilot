import WishlistPage from '@/components/wishlist-page'
import RequireSignIn from '@/components/require-sign-in'

export default async function WishlistRoute({ searchParams }) {
  return <RequireSignIn pathname="/wishlist" searchParams={searchParams}><WishlistPage /></RequireSignIn>
}
