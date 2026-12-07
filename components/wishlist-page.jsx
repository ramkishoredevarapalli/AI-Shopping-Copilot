'use client'

import Link from 'next/link'
import { ArrowLeft, Heart } from 'lucide-react'
import ProductCard from '@/components/product-card'
import { StoreHeader, StoreFooter } from '@/components/mobilemart-home'
import { useStore } from '@/components/store-provider'
import { storeProducts } from '@/lib/store-products'

export default function WishlistPage() {
  const { wishlist, ready } = useStore()
  const products = storeProducts.filter(product => wishlist.includes(product.id))
  return <div className="storefront"><StoreHeader /><main className="inner-page">
    <Link href="/" className="back-to-store"><ArrowLeft size={16} /> Continue shopping</Link>
    <div className="page-heading"><span>YOUR SAVED PHONES</span><h1>Wishlist</h1><p>Keep the phones you are considering together in one place.</p></div>
    {!ready ? <div className="catalog-loading" role="status">Loading your wishlist…</div> : products.length ? <><div className="results-toolbar"><p>{products.length} saved {products.length === 1 ? 'phone' : 'phones'}</p></div><div className="shop-product-grid">{products.map(product => <ProductCard key={product.id} product={product} />)}</div></> : <div className="empty-catalog empty-page"><div className="empty-icon"><Heart /></div><h2>Your wishlist is empty</h2><p>Tap the heart on a phone to save it here.</p><Link href="/products" className="button-primary">Browse phones</Link></div>}
    <p className="catalog-disclaimer">Wishlist items are saved in this browser only. They are not synced to your account or other devices.</p>
  </main><StoreFooter /></div>
}
