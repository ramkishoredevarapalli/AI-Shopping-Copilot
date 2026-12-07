'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Search, SlidersHorizontal } from 'lucide-react'
import ProductCard from '@/components/product-card'
import { StoreHeader } from '@/components/mobilemart-home'
import { formatPrice, storeProducts } from '@/lib/store-products'

export default function ProductListing() {
  const searchParams = useSearchParams()
  const [search, setSearch] = useState('')
  const [brand, setBrand] = useState('All')
  const [minPrice, setMinPrice] = useState(0)
  const [maxPrice, setMaxPrice] = useState(150000)
  const [sort, setSort] = useState('featured')

  useEffect(() => {
    setSearch(searchParams.get('q') || '')
    setMinPrice(Number(searchParams.get('minPrice')) || 0)
    setBrand('All')
    setMaxPrice(150000)
    setSort('featured')
  }, [searchParams])

  const results = useMemo(() => {
    const term = search.trim().toLowerCase()
    const list = storeProducts.filter(product => {
      const text = `${product.brand} ${product.name} ${product.specs.join(' ')}`.toLowerCase()
      return (!term || text.includes(term)) && (brand === 'All' || product.brand === brand) && product.price >= minPrice && product.price <= maxPrice
    })
    if (sort === 'price-low') list.sort((a, b) => a.price - b.price)
    if (sort === 'price-high') list.sort((a, b) => b.price - a.price)
    return list
  }, [search, brand, minPrice, maxPrice, sort])

  function clearFilters() {
    setSearch('')
    setBrand('All')
    setMinPrice(0)
    setMaxPrice(150000)
    setSort('featured')
    window.history.replaceState(null, '', '/products')
  }

  return <div className="storefront"><StoreHeader /><main className="inner-page">
    <Link href="/" className="back-to-store"><ArrowLeft size={16} /> Store home</Link>
    <div className="page-heading"><span>THE AI-SHOPPING-COPILOT CATALOG</span><h1>Find your next phone</h1><p>Search and filter the products currently listed in the storefront catalog.</p></div>
    <div className="listing-layout">
      <aside className="filter-panel"><div className="filter-title"><SlidersHorizontal size={18} /><h2>Filters</h2></div>
        <label className="filter-label" htmlFor="listing-search">Search brand, model, specs</label><div className="filter-search"><Search size={16} /><input id="listing-search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Try Samsung or camera" /></div>
        <label className="filter-label" htmlFor="brand-filter">Brand</label><select id="brand-filter" value={brand} onChange={event => setBrand(event.target.value)}>{['All', ...new Set(storeProducts.map(product => product.brand))].map(option => <option key={option}>{option}</option>)}</select>
        {minPrice > 0 && <p className="active-price-filter">Showing listings from {formatPrice(minPrice)} and above</p>}
        <label className="filter-label" htmlFor="price-filter">Maximum price <strong>{formatPrice(maxPrice)}</strong></label><input className="filter-range" id="price-filter" type="range" min="5000" max="150000" step="5000" value={maxPrice} onChange={event => setMaxPrice(Number(event.target.value))} /><div className="filter-range-labels"><span>{formatPrice(5000)}</span><span>{formatPrice(150000)}</span></div>
        <p className="filter-limitation">RAM and storage filters require variant data that is not available in this storefront catalog.</p>
        <button className="clear-filters" type="button" onClick={clearFilters}>Clear filters</button>
      </aside>
      <section className="listing-results" aria-label="Phone results"><div className="results-toolbar"><div><h2>Smartphones</h2><p>{results.length} {results.length === 1 ? 'product' : 'products'} found</p></div><label>Sort by <select value={sort} onChange={event => setSort(event.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div>
        {results.length ? <div className="shop-product-grid">{results.map(product => <ProductCard key={product.id} product={product} />)}</div> : <div className="empty-catalog listing-empty"><div className="empty-icon"><Search /></div><h3>No phones match those filters</h3><p>Try another search or clear the selected filters.</p><button type="button" className="button-primary" onClick={clearFilters}>Clear filters</button></div>}
      </section>
    </div>
    <p className="catalog-disclaimer">This page uses the products already listed in the storefront. Expanded inventory, variant filters, popularity, and newest-first sorting need those fields from a connected product catalog API.</p>
  </main></div>
}
