'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowLeft, PackageSearch } from 'lucide-react'
import { StoreHeader, StoreFooter } from '@/components/mobilemart-home'
import { formatPrice } from '@/lib/store-products'
import { readJsonResponse } from '@/lib/read-json-response'

function dateLabel(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [state, setState] = useState('loading')
  useEffect(() => {
    fetch('/api/orders', { cache: 'no-store' }).then(async response => {
      const body = await readJsonResponse(response)
      if (!response.ok) throw new Error(body.message || 'Could not load order history.')
      return body
    }).then(body => { setOrders(body); setState('ready') }).catch(() => setState('error'))
  }, [])

  return <div className="storefront"><StoreHeader /><main className="inner-page orders-page">
    <Link href="/account" className="back-to-store"><ArrowLeft size={16} /> Account</Link>
    <div className="page-heading"><span>YOUR ORDER REQUESTS</span><h1>Orders</h1><p>See saved requests and their current confirmation and payment status.</p></div>
    {state === 'loading' && <div className="catalog-loading" role="status">Loading your orders…</div>}
    {state === 'error' && <div className="checkout-notice" role="alert"><h2>Could not load order history</h2><p>Refresh the page or sign in again to view your saved requests.</p><button type="button" className="button-secondary" onClick={() => location.reload()}>Try again</button></div>}
    {state === 'ready' && !orders.length && <div className="empty-catalog empty-page"><div className="empty-icon"><PackageSearch /></div><h2>No order requests yet</h2><p>Requests you submit from checkout will appear here.</p><Link href="/products" className="button-primary">Continue browsing</Link></div>}
    {state === 'ready' && orders.length > 0 && <div className="orders-list">{orders.map(order => <article className="order-card" key={order.id}><header><div><span>ORDER NUMBER</span><strong>{order.orderNumber}</strong><small>{dateLabel(order.createdAt)}</small></div><span className="status-pill">{order.orderStatus === 'PENDING_CONFIRMATION' ? 'Awaiting confirmation' : order.orderStatus}</span></header><div className="order-card-items">{order.items.map((item, index) => <div key={`${item.id}-${index}`}><img src={item.image} alt="" /><span><strong>{item.brand} {item.name}</strong><small>Qty {item.quantity} · {item.variantLabel}</small></span><b>{formatPrice(item.lineTotal)}</b></div>)}</div><footer><div><span>Items subtotal</span><strong>{formatPrice(order.itemSubtotal)}</strong><small>Amount payable: to be confirmed · Payment: {order.paymentMethod === 'CASH_ON_DELIVERY' ? 'Cash on Delivery (not paid)' : 'not paid'}</small></div><Link className="button-primary" href={`/order-confirmation?id=${encodeURIComponent(order.id)}`}>View order & invoice</Link></footer></article>)}</div>}
  </main><StoreFooter /></div>
}
