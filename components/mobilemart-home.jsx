'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Heart, House, Menu, Search, ShoppingBag, Sparkles, UserRound, X } from 'lucide-react'
import ProductCard from '@/components/product-card'
import { useStore } from '@/components/store-provider'
import { formatPrice, storeProducts } from '@/lib/store-products'
import { homePhoneOptions } from '@/lib/home-phone-options'

const brands = ['All phones', ...new Set(storeProducts.map(product => product.brand))]

export function StoreHeader({ compact = false }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountName, setAccountName] = useState('')
  const { cartCount, wishlist } = useStore()

  useEffect(() => {
    let active = true
    fetch('/api/auth/me', { cache: 'no-store' })
      .then(response => response.ok ? response.json() : null)
      .then(account => { if (active && account?.fullName) setAccountName(account.fullName) })
      .catch(() => undefined)
    return () => { active = false }
  }, [])

  return <>
    <div className="store-utility"><span>Find Your Perfect Phone.</span><Link href="/" className="utility-home"><House size={13} /> Home</Link><Link href="/orders">Track orders</Link><Link href="/ai-assistant">Ask Copilot</Link></div>
    <header className="store-header">
      <Link href="/" className="store-logo" aria-label="AI-Shopping-Copilot home"><span className="store-logo-mark">AI</span><span>AI-Shopping-Copilot<small>SMARTER PHONE SHOPPING</small></span></Link>
      {!compact && <form className="store-search" action="/products" role="search"><input name="q" aria-label="Search phones" placeholder="Search phones, brands and features" /><button aria-label="Search"><Search size={19} /></button></form>}
      <nav className="store-actions" aria-label="Shopping and account">
        <Link href={accountName ? '/account' : '/login'} className="store-action"><UserRound /><span><small>{accountName ? `Hi, ${accountName.split(' ')[0]}` : 'Sign in'}</small><strong>Account</strong></span></Link>
        <Link href="/wishlist" className="store-action"><span className="action-icon"><Heart /><i>{wishlist.length}</i></span><span><small>Your</small><strong>Wishlist</strong></span></Link>
        <Link href="/orders" className="store-action orders-action"><span className="action-icon"><ShoppingBag /></span><span><small>Past</small><strong>Orders</strong></span></Link>
        <Link href="/cart" className="store-action"><span className="action-icon"><ShoppingBag /><i>{cartCount}</i></span><span><small>Your</small><strong>Cart</strong></span></Link>
      </nav>
      <button type="button" className="store-menu-button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>{menuOpen ? <X /> : <Menu />}</button>
    </header>
    {!compact && <nav className={`store-category-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
      <Link href="/products">All phones</Link>
      <Link href="/products?q=Samsung">Samsung</Link>
      <Link href="/products?q=Apple">Apple</Link>
      <Link href="/products?q=OnePlus">OnePlus</Link>
      <Link href="/products?q=Google">Google</Link>
      <Link href="/#compare">Compare by budget</Link>
      <Link href="/ai-assistant" className="category-ai"><Sparkles size={15} /> Ask Copilot</Link>
    </nav>}
  </>
}

export function StoreFooter() {
  return <footer className="store-footer">
    <div className="footer-main">
      <div className="footer-brand"><Link href="/" className="store-logo"><span className="store-logo-mark">AI</span><span>AI-Shopping-Copilot<small>SMARTER PHONE SHOPPING</small></span></Link><p>Compare phone features and make a choice that fits you.</p></div>
      <div><h3>Shop</h3><Link href="/products">All phones</Link><Link href="/products?q=Apple">Apple</Link><Link href="/#compare">Budget comparison</Link></div>
      <div><h3>Your account</h3><Link href="/account">Account</Link><Link href="/wishlist">Wishlist</Link><Link href="/orders">Orders</Link><Link href="/cart">Cart</Link></div>
      <div><h3>Help & information</h3><Link href="/ai-assistant">Ask Copilot</Link><Link href="/account">Account help</Link><p>Catalog prices and availability can change. Confirm details with the linked retailer.</p></div>
    </div>
    <div className="footer-bottom"><span>© 2026 AI-Shopping-Copilot</span><span>Product information is shown with its available source.</span></div>
  </footer>
}

export default function AIShoppingCopilotHome() {
  const [activeBrand, setActiveBrand] = useState('All phones')
  const [sort, setSort] = useState('featured')
  const [compareBudget, setCompareBudget] = useState(25000)
  const [comparison, setComparison] = useState([])
  const [comparisonWarning, setComparisonWarning] = useState('')
  const [comparisonError, setComparisonError] = useState('')
  const [comparisonLoading, setComparisonLoading] = useState(true)

  const visibleProducts = useMemo(() => {
    const filtered = activeBrand === 'All phones' ? [...storeProducts] : storeProducts.filter(product => product.brand === activeBrand)
    if (sort === 'price-low') filtered.sort((a, b) => a.price - b.price)
    if (sort === 'price-high') filtered.sort((a, b) => b.price - a.price)
    return filtered
  }, [activeBrand, sort])

  useEffect(() => {
    const controller = new AbortController()
    async function loadComparison() {
      setComparisonLoading(true)
      setComparisonError('')
      setComparisonWarning('')
      try {
        const response = await fetch('/api/ai/recommend', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: `Compare phones under ${formatPrice(compareBudget)}`, maxResults: 23 }),
          signal: controller.signal,
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.message || 'The phone comparison could not be loaded.')
        setComparison(data.recommendations || [])
        setComparisonWarning(data.warnings?.[0] || '')
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setComparisonError(error instanceof Error ? error.message : 'The phone comparison could not be loaded.')
      } finally {
        if (!controller.signal.aborted) setComparisonLoading(false)
      }
    }
    loadComparison()
    return () => controller.abort()
  }, [compareBudget])

  const comparisonByPrice = [...comparison].sort((a, b) => a.variant.currentPrice - b.variant.currentPrice)

  return <div className="storefront">
    <StoreHeader />
    <main className="home-main">
      <section className="home-intro" aria-labelledby="home-title">
        <div><span>AI-Shopping-Copilot smartphones</span><h1 id="home-title">Shop phones</h1><p>Compare models, prices, and specifications to find the right phone for you.</p></div>
        <div className="home-shortcuts"><Link href="/products">Browse all phones <ArrowRight size={15} /></Link><Link href={`/ai-assistant?prompt=${encodeURIComponent('Help me find my perfect smartphone')}`}><Sparkles size={15} /> Get help choosing</Link></div>
      </section>

      <nav className="home-brand-filter" aria-label="Filter featured phones by brand">{brands.map(brand => <button type="button" key={brand} aria-pressed={activeBrand === brand} className={activeBrand === brand ? 'active' : ''} onClick={() => setActiveBrand(brand)}>{brand}</button>)}</nav>

      <section className="shop-section home-products" id="featured">
        <div className="section-title"><div><span>Current storefront catalog</span><h2>{activeBrand === 'All phones' ? 'Featured smartphones' : `${activeBrand} phones`}</h2><p className="section-description">Browse the phones currently listed in the storefront.</p></div><Link href="/products">View all <ArrowRight size={16} /></Link></div>
        <div className="catalog-toolbar"><p>{visibleProducts.length} {visibleProducts.length === 1 ? 'phone' : 'phones'} shown</p><div><label htmlFor="home-sort">Sort by</label><select id="home-sort" value={sort} onChange={event => setSort(event.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></div></div>
        <div className="shop-product-grid">{visibleProducts.map(product => <ProductCard key={product.id} product={product} homeOptions={homePhoneOptions[product.id]} />)}</div>
        {visibleProducts.length === 0 && <div className="empty-catalog"><h3>No featured phones from {activeBrand} yet</h3><p>Browse the full catalog or choose another brand.</p><button type="button" className="button-secondary" onClick={() => setActiveBrand('All phones')}>Show all phones</button></div>}
      </section>

      <section className="budget-section home-budget" id="compare"><div className="section-title"><div><span>Compare prices</span><h2>Find phones in your budget</h2><p className="section-description">Compare catalog variants priced at or below your selected amount.</p></div><span className="budget-count">{comparisonLoading ? 'Updating…' : `${comparison.length} matches`}</span></div>
        <div className="budget-panel"><div className="budget-value"><label htmlFor="compare-budget">Maximum budget</label><output htmlFor="compare-budget">{formatPrice(compareBudget)}</output></div><input id="compare-budget" type="range" min="5000" max="140000" step="5000" value={compareBudget} onChange={event => setCompareBudget(Number(event.target.value))} /><div className="budget-range"><span>{formatPrice(5000)}</span><span>{formatPrice(140000)}</span></div></div>
        {comparisonWarning && comparison.length > 0 && <p className="catalog-notice">{comparisonWarning}</p>}
        {comparisonError && <p className="catalog-error" role="alert">{comparisonError}</p>}
        {comparisonLoading && <p className="catalog-loading" role="status">Loading matching phones…</p>}
        {!comparisonLoading && !comparisonError && comparison.length === 0 && <div className="empty-catalog">No matching phones at this budget. Try increasing the amount.</div>}
        {!comparisonLoading && comparison.length > 0 && <div className="comparison-scroll"><table className="catalog-comparison"><caption className="sr-only">Phones matching a maximum budget of {formatPrice(compareBudget)}</caption><thead><tr><th>Phone</th><th>Price</th><th>Memory</th><th>Processor</th><th>Display</th><th>Camera</th><th>Battery</th></tr></thead><tbody>{comparisonByPrice.map(item => <tr key={`${item.product.brand}-${item.product.modelName}-${item.variant.id}`}><th><div className="comparison-product">{item.product.productImageUrl && <img src={item.product.productImageUrl} alt="" loading="lazy" />}<span><small>{item.product.brand}</small>{item.product.modelName}</span></div></th><td><strong>{formatPrice(item.variant.currentPrice)}</strong><a href={item.variant.priceSourceUrl} target="_blank" rel="noreferrer">Price source</a></td><td>{item.variant.ramGb == null ? 'RAM not listed' : `${item.variant.ramGb}GB RAM`}<br />{item.variant.storageGb}GB storage</td><td>{item.product.processor}</td><td>{item.product.displayType}</td><td>{item.product.rearCamera}</td><td>{item.product.batteryMah?.toLocaleString('en-IN') || 'Not listed'}</td></tr>)}</tbody></table></div>}
      </section>

      <div className="home-assistant-link"><span>Need help choosing?</span><Link href="/ai-assistant">Ask Copilot for a recommendation <ArrowRight size={15} /></Link></div>
    </main>
    <StoreFooter />
  </div>
}
