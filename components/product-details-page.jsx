'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowLeft, Heart, ShoppingCart, Smartphone } from 'lucide-react'
import ProductCard from '@/components/product-card'
import { StoreHeader, StoreFooter } from '@/components/mobilemart-home'
import { useStore } from '@/components/store-provider'
import { formatPrice, storeProducts } from '@/lib/store-products'
import { getPhoneColorOptions, homePhoneOptions } from '@/lib/home-phone-options'

function formatStorage(storageGb) {
  return storageGb >= 1024 ? `${storageGb / 1024}TB` : `${storageGb}GB`
}

function PhoneVariantOptions({ product, selectedConfiguration, setSelectedConfiguration, selectedColor, setSelectedColor }) {
  const options = homePhoneOptions[product.id]

  if (!options) return null

  const configuration = options.configurations[selectedConfiguration]
  const colors = getPhoneColorOptions(options, configuration)
  const color = colors.includes(selectedColor) ? selectedColor : colors[0]
  const variantPrice = configuration.price

  return <section className="phone-variant-options" aria-label={`${product.name} options`}>
    <div className="phone-variant-group">
      <h2>{options.configurations.some(option => option.ramGb == null) ? 'Choose storage' : 'Choose RAM and storage'}</h2>
      <div className="phone-variant-choices" role="group" aria-label={`${product.name} RAM and storage options`}>
        {options.configurations.map((option, index) => {
          const label = `${option.ramGb == null ? '' : `${option.ramGb}GB RAM · `}${formatStorage(option.storageGb)} storage`
          return <button type="button" key={`${option.ramGb ?? 'unlisted'}-${option.storageGb}`} className={selectedConfiguration === index ? 'selected' : ''} aria-pressed={selectedConfiguration === index} onClick={() => {
            setSelectedConfiguration(index)
            const availableColors = option.colors || options.colors
            if (!availableColors.includes(color)) setSelectedColor(availableColors[0])
          }}>{label}</button>
        })}
      </div>
    </div>
    {colors.length > 0
      ? <>
        <div className="phone-variant-group">
          <h2>Choose color (verified photos)</h2>
          <div className="phone-variant-choices" role="group" aria-label={`${product.name} colors with manufacturer photos`}>
            {colors.map(option => <button type="button" key={option} className={color === option ? 'selected' : ''} aria-pressed={color === option} onClick={() => setSelectedColor(option)}>{option}</button>)}
          </div>
        </div>
        <p className="phone-variant-selection" aria-live="polite">
          Selected: {configuration.ramGb == null ? '' : `${configuration.ramGb}GB RAM · `}{formatStorage(configuration.storageGb)}{color ? ` · ${color}` : ''}
        </p>
      </>
      : <p className="phone-variant-note">No verified manufacturer color photos are available for this phone yet, so color switching is unavailable.</p>}
    {variantPrice != null && <p className="phone-variant-price" aria-live="polite">{`${options.priceLabel || 'Manufacturer price'}: ${formatPrice(variantPrice)}`}</p>}
    {options.sourceUrl && <a className="phone-variant-source" href={options.sourceUrl} target="_blank" rel="noreferrer">Verify options with the manufacturer</a>}
  </section>
}

export default function ProductDetailsPage() {
  const [productId, setProductId] = useState('')
  const [failedDetailImage, setFailedDetailImage] = useState('')
  const [selectedConfiguration, setSelectedConfiguration] = useState(0)
  const [selectedColor, setSelectedColor] = useState('')
  const { addToCart, toggleWishlist, wishlist } = useStore()
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('id') || ''
    setProductId(id)
    setSelectedConfiguration(0)
    setSelectedColor(getPhoneColorOptions(homePhoneOptions[id], homePhoneOptions[id]?.configurations[0])[0] || '')
    setFailedDetailImage('')
  }, [])
  const product = storeProducts.find(item => item.id === productId || item.name === productId)
  const related = storeProducts.filter(item => item.id !== product?.id).slice(0, 3)
  const phoneOptions = product ? homePhoneOptions[product.id] : null
  const availableColors = phoneOptions ? getPhoneColorOptions(phoneOptions, phoneOptions.configurations[selectedConfiguration]) : []
  const activeColor = availableColors.includes(selectedColor) ? selectedColor : availableColors[0]
  const activeImage = (activeColor && phoneOptions?.colorImages?.[activeColor]) || product?.image

  return <div className="storefront"><StoreHeader />{product ? <main className="inner-page">
    <Link href="/products" className="back-to-store"><ArrowLeft size={16} /> All phones</Link>
    <section className="details-layout"><div className="details-image">{failedDetailImage === activeImage ? <div className="details-image-fallback"><Smartphone size={68} /><span>{product.brand}</span></div> : <img key={activeImage} src={activeImage} alt={`${product.brand} ${product.name}${activeColor ? ` in ${activeColor}` : ''}`} width="600" height="600" decoding="async" onError={() => setFailedDetailImage(activeImage)} />}</div><div className="details-copy"><span className="shop-product-brand">{product.brand}</span><h1>{product.name}</h1><PhoneVariantOptions key={product.id} product={product} selectedConfiguration={selectedConfiguration} setSelectedConfiguration={setSelectedConfiguration} selectedColor={activeColor || ''} setSelectedColor={setSelectedColor} />{(!phoneOptions || phoneOptions.configurations[selectedConfiguration]?.price == null) && <div className="details-price"><strong>{formatPrice(product.price)}</strong>{product.oldPrice > product.price && <><del>{formatPrice(product.oldPrice)}</del><span>{Math.round((1 - product.price / product.oldPrice) * 100)}% off</span></>}</div>}<div className="details-specs"><h2>Listed highlights</h2>{product.specs.map(spec => <div key={spec}><span>•</span>{spec}</div>)}</div><div className="details-actions"><button type="button" className="button-primary" onClick={() => addToCart(product)}><ShoppingCart size={17} /> Add to cart</button><button type="button" className="button-secondary" onClick={() => toggleWishlist(product)}><Heart size={17} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} /> {wishlist.includes(product.id) ? 'Saved' : 'Add to wishlist'}</button></div></div></section>
    {related.length > 0 && <section className="shop-section related-section"><div className="section-title"><div><span>From the current catalog</span><h2>More phones to explore</h2></div><Link href="/products">View all <ArrowLeft className="arrow-turn" size={16} /></Link></div><div className="shop-product-grid">{related.map(item => <ProductCard key={item.id} product={item} />)}</div></section>}
  </main> : <main className="inner-page"><div className="empty-catalog empty-page"><h1>Phone not found</h1><p>This phone is not in the currently available storefront catalog.</p><Link href="/products" className="button-primary">Browse phones</Link></div></main>}<StoreFooter /></div>
}
