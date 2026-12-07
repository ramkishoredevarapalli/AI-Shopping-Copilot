'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Check, ShieldAlert, Smartphone } from 'lucide-react'
import { StoreFooter, StoreHeader } from '@/components/mobilemart-home'
import { useStore } from '@/components/store-provider'
import { formatPrice, storeProducts } from '@/lib/store-products'
import { readJsonResponse } from '@/lib/read-json-response'

const blankAddress = { fullName: '', phone: '', addressLine: '', city: '', state: '', postalCode: '' }
const CASH_ON_DELIVERY = 'CASH_ON_DELIVERY'
const fields = [
  { key: 'fullName', label: 'Full name', type: 'text', autocomplete: 'name', maxLength: 100 },
  { key: 'phone', label: 'Phone number', type: 'tel', autocomplete: 'tel', inputMode: 'tel', maxLength: 20 },
  { key: 'addressLine', label: 'Street address', type: 'text', autocomplete: 'street-address', maxLength: 250, wide: true },
  { key: 'city', label: 'City', type: 'text', autocomplete: 'address-level2', maxLength: 100 },
  { key: 'state', label: 'State', type: 'text', autocomplete: 'address-level1', maxLength: 100 },
  { key: 'postalCode', label: 'PIN code', type: 'text', autocomplete: 'postal-code', inputMode: 'numeric', maxLength: 6, pattern: '[0-9]{6}' },
]

function ProductImage({ product }) {
  const [failed, setFailed] = useState(false)
  return failed || !product.image
    ? <span className="checkout-product-fallback" aria-label="Product image unavailable"><Smartphone size={24} /></span>
    : <img src={product.image} alt={`${product.brand} ${product.name}`} onError={() => setFailed(true)} />
}

function makeIdempotencyKey() {
  try {
    const saved = window.sessionStorage.getItem('mobilemart-order-request-key')
    if (saved) return saved
  } catch { /* Continue with a page-session key when storage is unavailable. */ }
  const key = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
  try { window.sessionStorage.setItem('mobilemart-order-request-key', key) } catch { /* The ref below still protects repeat clicks on this page. */ }
  return key
}

export default function CheckoutPage() {
  const router = useRouter()
  const { cart, ready, clearCart } = useStore()
  const [address, setAddress] = useState(blankAddress)
  const [paymentMethod, setPaymentMethod] = useState(CASH_ON_DELIVERY)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [accountName, setAccountName] = useState('')
  const requestKey = useRef('')
  const lines = useMemo(() => cart.map(item => ({ ...item, product: storeProducts.find(product => product.id === item.id) })), [cart])
  const unavailableItems = lines.filter(item => !item.product)
  const availableLines = lines.filter(item => item.product)
  const subtotal = availableLines.reduce((sum, item) => sum + (item.product.oldPrice || item.product.price) * item.quantity, 0)
  const discount = availableLines.reduce((sum, item) => sum + Math.max(0, (item.product.oldPrice || item.product.price) - item.product.price) * item.quantity, 0)
  const itemCount = availableLines.reduce((sum, item) => sum + item.quantity, 0)

  useEffect(() => {
    let active = true
    fetch('/api/auth/me', { cache: 'no-store' })
      .then(response => response.ok ? response.json().catch(() => null) : null)
      .then(account => {
        if (active && account) {
          setAccountName(account.fullName || '')
          setAddress(current => ({ ...current, fullName: current.fullName || account.fullName || '' }))
        }
      })
      .catch(() => undefined)
    return () => { active = false }
  }, [])

  function change(field, value) {
    setAddress(current => ({ ...current, [field]: value }))
    setErrors(current => ({ ...current, [field]: undefined }))
    setMessage('')
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setMessage('')
    setErrors({})
    try {
      if (!availableLines.length) throw new Error('Your cart is empty. Add a phone before checkout.')
      if (unavailableItems.length) throw new Error('Your cart has a product that is no longer in the catalog. Return to your cart and remove it.')

      const payload = {
        ...address,
        paymentMethod,
        items: availableLines.map(({ id, quantity }) => ({ id, quantity })),
      }
      const validationResponse = await fetch('/api/orders/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: payload.items }),
      })
      const validation = await readJsonResponse(validationResponse)
      if (!validationResponse.ok || !validation.valid) {
        setErrors(validation.errors || {})
        throw new Error(validation.message || 'Please review your delivery details and cart.')
      }

      const key = requestKey.current || makeIdempotencyKey()
      requestKey.current = key
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
        body: JSON.stringify(payload),
      })
      const result = await readJsonResponse(response)
      if (!response.ok || !result.order?.id) {
        setErrors(result.errors || {})
        throw new Error(result.message || 'We could not save your order request. Please try again.')
      }

      clearCart()
      router.push(`/order-confirmation?id=${encodeURIComponent(result.order.id)}`)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'We could not submit your request. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="storefront">
    <StoreHeader />
    <main className="inner-page checkout-page">
      <Link href="/cart" className="back-to-store"><ArrowLeft size={16} /> Back to cart</Link>
      <div className="page-heading"><span>CHECKOUT</span><h1>Delivery and review</h1><p>Confirm the items and enter the address for this order request.</p></div>
      <ol className="checkout-progress" aria-label="Checkout progress">
        <li className="is-complete"><span><Check size={13} /></span><div><small>STEP 1</small><strong>Cart</strong></div></li>
        <li className="is-current" aria-current="step"><span>2</span><div><small>STEP 2</small><strong>Delivery</strong></div></li>
        <li><span>3</span><div><small>STEP 3</small><strong>Request saved</strong></div></li>
      </ol>

      {!ready ? <div className="catalog-loading" role="status">Loading your cart…</div>
        : !cart.length ? <section className="checkout-notice"><h2>Your cart is empty</h2><p>Add a phone before starting checkout.</p><Link className="button-primary" href="/products">Browse phones</Link></section>
          : <form onSubmit={submit} className="checkout-layout">
            <div className="checkout-main">
              <section className="checkout-panel" aria-labelledby="delivery-title">
                <div className="checkout-section-heading"><span className="checkout-step-number">1</span><div><h2 id="delivery-title">Delivery address</h2><p>Where should we send your order request?</p></div></div>
                {accountName && <p className="checkout-account">Signed in as {accountName}. Your request will be saved to this account.</p>}
                <div className="checkout-fields">{fields.map(field => <label key={field.key} className={field.wide ? 'field-wide' : ''}>{field.label}<input name={field.key} autoComplete={field.autocomplete} type={field.type} inputMode={field.inputMode} maxLength={field.maxLength} pattern={field.pattern} value={address[field.key]} onChange={event => change(field.key, event.target.value)} aria-invalid={Boolean(errors[field.key])} aria-describedby={errors[field.key] ? `${field.key}-error` : undefined} required />{errors[field.key] && <small className="field-error" id={`${field.key}-error`}>{errors[field.key]}</small>}</label>)}</div>
              </section>

              <section className="checkout-panel" aria-labelledby="summary-title">
                <div className="checkout-section-heading"><span className="checkout-step-number">2</span><div><h2 id="summary-title">Review your items</h2><p>{itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart</p></div></div>
                {unavailableItems.length > 0 && <p className="checkout-message" role="alert">One or more cart items are no longer available in the storefront catalog. <Link href="/cart">Review your cart</Link>.</p>}
                <div className="checkout-items">{availableLines.map(({ id, quantity, product }) => <article key={id} className="checkout-item"><ProductImage product={product} /><div><span>{product.brand}</span><strong>{product.name}</strong><small>Variant: Not specified in catalog · Quantity: {quantity}</small><small>Unit price: {formatPrice(product.price)}</small></div><b>{formatPrice(product.price * quantity)}</b></article>)}</div>
                <Link href="/cart" className="checkout-edit-link">Edit cart</Link>
              </section>

              <section className="checkout-panel checkout-payment-panel" aria-labelledby="payment-title">
                <div className="checkout-section-heading"><span className="checkout-step-number">3</span><div><h2 id="payment-title">Payment method</h2><p>Choose how you plan to pay after your request is confirmed.</p></div></div>
                <fieldset className="checkout-payment-options">
                  <legend>Available payment method</legend>
                  <label className="checkout-payment-option">
                    <input type="radio" name="paymentMethod" value={CASH_ON_DELIVERY} checked={paymentMethod === CASH_ON_DELIVERY} onChange={() => setPaymentMethod(CASH_ON_DELIVERY)} aria-invalid={Boolean(errors.paymentMethod)} aria-describedby={errors.paymentMethod ? 'payment-method-error' : undefined} required />
                    <span><strong>Cash on Delivery (COD)</strong><small>Pay when your order is delivered. Your request must be confirmed first.</small></span>
                  </label>
                </fieldset>
                {errors.paymentMethod && <small className="field-error" id="payment-method-error">{errors.paymentMethod}</small>}
                <p>Submitting creates an order request only. No payment is taken now; stock, delivery charges, taxes, and the final amount still need confirmation.</p>
              </section>
              {message && <p className="checkout-message" role="alert">{message}</p>}
            </div>

            <aside className="checkout-panel checkout-total" aria-labelledby="price-title">
              <h2 id="price-title">Price summary</h2>
              <div><span>Item subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
              <div><span>Catalog discount</span><strong>{discount > 0 ? `−${formatPrice(discount)}` : formatPrice(0)}</strong></div>
              <div><span>Delivery</span><span>To be confirmed</span></div>
              <div><span>Taxes</span><span>Not configured</span></div>
              <hr />
              <div><span>Items after discount</span><strong>{formatPrice(subtotal - discount)}</strong></div>
              <div className="checkout-payable"><strong>Final amount payable</strong><strong>To be confirmed</strong></div>
              <p className="checkout-warning"><ShieldAlert size={17} /> Stock, delivery charges and taxes are not connected. Submitting saves a pending request, not a confirmed purchase or payment.</p>
              <button className="button-primary checkout-button" type="submit" disabled={busy || !ready || !cart.length || unavailableItems.length > 0}>{busy ? 'Submitting request…' : 'Submit order request'}</button>
              <Link href="/cart" className="checkout-back-link">Return to cart</Link>
            </aside>
          </form>}
    </main>
    <StoreFooter />
  </div>
}
