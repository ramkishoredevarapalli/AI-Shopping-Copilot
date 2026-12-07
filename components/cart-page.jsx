'use client'

import Link from 'next/link'
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { StoreHeader, StoreFooter } from '@/components/mobilemart-home'
import { useStore } from '@/components/store-provider'
import { formatPrice, storeProducts } from '@/lib/store-products'

export default function CartPage() {
  const router = useRouter()
  const { cart, ready, removeFromCart, setQuantity } = useStore()
  const lines = cart.map(item => ({ ...item, product: storeProducts.find(product => product.id === item.id) })).filter(item => item.product)
  const subtotal = lines.reduce((sum, item) => sum + (item.product.oldPrice || item.product.price) * item.quantity, 0)
  const discount = lines.reduce((sum, item) => sum + Math.max(0, (item.product.oldPrice || item.product.price) - item.product.price) * item.quantity, 0)
  const payableItems = subtotal - discount

  return <div className="storefront"><StoreHeader /><main className="inner-page">
    <Link href="/products" className="back-to-store"><ArrowLeft size={16} /> Continue shopping</Link>
    <div className="page-heading"><span>YOUR SHOPPING BAG</span><h1>Shopping cart</h1><p>Review the phones you have added to this browser’s cart.</p></div>
    {!ready ? <div className="catalog-loading" role="status">Loading your cart…</div> : lines.length ? <div className="cart-layout"><section className="cart-lines" aria-label="Cart items">{lines.map(({ id, quantity, product }) => <article className="cart-line" key={id}><Link className="cart-image" href={`/product-details?id=${encodeURIComponent(id)}`}><img src={product.image} alt={`${product.brand} ${product.name}`} /></Link><div className="cart-description"><span>{product.brand}</span><h2><Link href={`/product-details?id=${encodeURIComponent(id)}`}>{product.name}</Link></h2><p>Standard listed product · Variant selection is not available</p><strong>{formatPrice(product.price)}</strong></div><div className="cart-line-actions"><div className="quantity-control"><button type="button" aria-label={`Decrease quantity of ${product.name}`} onClick={() => quantity > 1 ? setQuantity(id, quantity - 1) : removeFromCart(id)}><Minus size={14} /></button><span>{quantity}</span><button type="button" aria-label={`Increase quantity of ${product.name}`} disabled={quantity >= 10} onClick={() => setQuantity(id, quantity + 1)}><Plus size={14} /></button></div><button className="remove-cart-item" type="button" onClick={() => removeFromCart(id)}><Trash2 size={15} /> Remove</button></div><strong className="cart-line-total">{formatPrice(product.price * quantity)}</strong></article>)}</section>
      <aside className="cart-summary"><h2>Order summary</h2><div><span>Subtotal ({lines.reduce((sum, line) => sum + line.quantity, 0)} items)</span><strong>{formatPrice(subtotal)}</strong></div>{discount > 0 && <div><span>Catalog discount</span><strong>−{formatPrice(discount)}</strong></div>}<div><span>Delivery</span><span>To be confirmed</span></div><hr /><div className="cart-total"><span>Phone prices</span><strong>{formatPrice(payableItems)}</strong></div><button className="button-primary checkout-button" type="button" onClick={() => router.push('/checkout')}>Proceed to checkout</button><p>Availability, delivery, taxes and payment are confirmed separately. Submitting checkout saves a request only.</p></aside>
    </div> : <div className="empty-catalog empty-page"><div className="empty-icon"><ShoppingBag /></div><h2>Your cart is empty</h2><p>When you add a phone, it will appear here.</p><Link href="/products" className="button-primary">Explore phones</Link></div>}
    <p className="catalog-disclaimer">Cart data is stored in this browser. Checkout saves a pending request under your account; it does not confirm stock or payment.</p>
  </main><StoreFooter /></div>
}
