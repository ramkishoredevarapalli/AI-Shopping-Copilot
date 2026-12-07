'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowLeft, Download, Printer, ShoppingBag } from 'lucide-react'
import { StoreFooter, StoreHeader } from '@/components/mobilemart-home'
import { formatPrice } from '@/lib/store-products'
import { readJsonResponse } from '@/lib/read-json-response'

function dateLabel(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeStyle: 'short' }).format(date)
}

export default function OrderInvoicePage() {
  const params = useSearchParams()
  const orderId = params.get('id') || ''
  const [order, setOrder] = useState(null)
  const [state, setState] = useState('loading')

  useEffect(() => {
    if (!orderId) { setState('error'); return }
    let active = true
    fetch(`/api/orders?id=${encodeURIComponent(orderId)}`, { cache: 'no-store' }).then(async response => {
      const body = await readJsonResponse(response)
      if (!response.ok) throw new Error(body.message || 'Could not load this order.')
      return body
    }).then(body => {
      if (active) {
        setOrder(body)
        setState('ready')
        try { sessionStorage.removeItem('mobilemart-order-request-key') } catch { /* Storage can be disabled by the browser. */ }
      }
    }).catch(() => { if (active) setState('error') })
    return () => { active = false }
  }, [orderId])

  function printInvoice() { window.print() }

  return <div className="storefront"><StoreHeader /><main className="inner-page invoice-page">
    <Link href="/orders" className="back-to-store no-print"><ArrowLeft size={16} /> My orders</Link>
    {state === 'loading' && <div className="catalog-loading" role="status">Loading your order…</div>}
    {state === 'error' && <section className="checkout-notice"><h1>Order not found</h1><p>This order could not be loaded for your account.</p><Link href="/orders" className="button-primary">View my orders</Link></section>}
    {state === 'ready' && order && <>
      <section className="order-status-banner no-print"><div><span className="status-pill">{order.orderStatus === 'PENDING_CONFIRMATION' ? 'Awaiting confirmation' : order.orderStatus}</span><h1>Order request received</h1><p>Your request is saved. This is not a confirmed purchase and no payment was taken.</p></div><ShoppingBag size={30} /></section>
      <article className="invoice-sheet" id="invoice">
        <header className="invoice-heading"><div className="invoice-brand"><span className="store-logo-mark">AI</span><div><strong>AI-Shopping-Copilot</strong><small>SMARTER PHONE SHOPPING</small></div></div><div className="invoice-title"><span>ORDER SUMMARY</span><strong>{order.orderNumber}</strong></div></header>
        <div className="invoice-meta"><div><span>Order date</span><strong>{dateLabel(order.createdAt)}</strong></div><div><span>Order status</span><strong>{order.orderStatus === 'PENDING_CONFIRMATION' ? 'Awaiting manual confirmation' : order.orderStatus}</strong></div><div><span>Payment status</span><strong>Not paid</strong></div></div>
        <div className="invoice-address-grid"><section><h2>Customer</h2><strong>{order.customer.name}</strong><span>{order.customer.email}</span><span>{order.address.phone}</span></section><section><h2>Delivery address</h2><strong>{order.address.fullName}</strong><span>{order.address.addressLine}</span><span>{order.address.city}, {order.address.state} {order.address.postalCode}</span><span>{order.address.phone}</span></section></div>
        <div className="invoice-table-wrap"><table className="invoice-table"><thead><tr><th>Product</th><th>Variant</th><th>Qty</th><th>Unit price</th><th>Line total</th></tr></thead><tbody>{order.items.map((item, index) => <tr key={`${item.id}-${index}`}><td><div className="invoice-product"><img src={item.image} alt="" /><span><small>{item.brand}</small><strong>{item.name}</strong></span></div></td><td>{item.variantLabel}</td><td>{item.quantity}</td><td>{formatPrice(item.unitPrice)}</td><td>{formatPrice(item.lineTotal)}</td></tr>)}</tbody></table></div>
        <div className="invoice-bottom"><div className="invoice-payment"><h2>Payment and fulfillment</h2><p>Payment method: {order.paymentMethod === 'CASH_ON_DELIVERY' ? 'Cash on Delivery (COD)' : 'Not configured'}</p><p>Payment status: Not paid</p><p>Stock status: Unknown</p><p>Estimated delivery: Not available</p></div><div className="invoice-totals"><div><span>Item subtotal</span><strong>{formatPrice(order.itemSubtotal)}</strong></div><div><span>Discount</span><strong>{formatPrice(order.discountAmount)}</strong></div><div><span>Delivery fee</span><span>Not configured</span></div><div><span>Taxes</span><span>Not configured</span></div><div className="invoice-grand-total"><strong>Final amount</strong><strong>To be confirmed</strong></div></div></div>
        <footer className="invoice-footnote">This document records your order request and listed item prices. It is not a tax invoice or proof of payment. Final availability, delivery charges, taxes and payable amount require confirmation.</footer>
      </article>
      <div className="invoice-actions no-print"><button type="button" className="button-primary" onClick={printInvoice}><Download size={16} /> Download invoice (PDF)</button><button type="button" className="button-secondary" onClick={printInvoice}><Printer size={16} /> Print invoice</button><Link href="/products" className="button-secondary">Continue shopping</Link><Link href="/orders" className="button-secondary">View my orders</Link></div>
      <p className="print-instruction no-print">The PDF action opens your browser’s print dialog. Choose “Save as PDF” to download a copy.</p>
    </>}
  </main><StoreFooter /></div>
}
