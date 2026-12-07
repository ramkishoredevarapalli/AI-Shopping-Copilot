'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, ChevronDown, Heart, ShoppingCart } from 'lucide-react'
import { formatPrice } from '@/lib/store-products'
import { useStore } from '@/components/store-provider'
import { getPhoneColorOptions } from '@/lib/home-phone-options'

function formatStorage(storageGb) {
  return storageGb >= 1024 ? `${storageGb / 1024}TB` : `${storageGb}GB`
}

export default function ProductCard({ product, homeOptions }) {
  const { addToCart, toggleWishlist, wishlist } = useStore()
  const [failedImage, setFailedImage] = useState('')
  const [optionsOpen, setOptionsOpen] = useState(false)
  const [selectedConfiguration, setSelectedConfiguration] = useState(0)
  const [selectedColor, setSelectedColor] = useState(homeOptions?.colors?.[0] || '')
  const saved = wishlist.includes(product.id)
  const configuration = homeOptions?.configurations[selectedConfiguration]
  const colors = homeOptions ? getPhoneColorOptions(homeOptions, configuration) : []
  const color = colors.includes(selectedColor) ? selectedColor : colors[0]
  const image = (color && homeOptions?.colorImages?.[color]) || product.image
  const selectedPrice = configuration?.price ?? product.price
  const discountPercent = !homeOptions && product.oldPrice > selectedPrice
    ? Math.round((1 - selectedPrice / product.oldPrice) * 100)
    : null

  return <article className="shop-product-card">
    <div className="shop-product-image">
      <button type="button" className={`product-heart ${saved ? 'is-saved' : ''}`} aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`} aria-pressed={saved} onClick={() => toggleWishlist(product)}>
        <Heart size={19} fill={saved ? 'currentColor' : 'none'} />
      </button>
      <Link href={`/product-details?id=${encodeURIComponent(product.id)}`} tabIndex={-1} aria-hidden="true">
        {failedImage === image
          ? <span className="product-image-fallback" aria-hidden="true"><span>M</span>{product.brand}</span>
          : <img src={image} alt={`${product.brand} ${product.name}${homeOptions && color ? ` in ${color}` : ''}`} width="360" height="360" loading="lazy" decoding="async" onError={() => setFailedImage(image)} />}
      </Link>
    </div>
    <div className="shop-product-info">
      <span className="shop-product-brand">{product.brand}</span>
      <h3><Link href={`/product-details?id=${encodeURIComponent(product.id)}`}>{product.name}</Link></h3>
      <ul className="shop-product-specs">{product.specs.map(spec => <li key={spec}>{spec}</li>)}</ul>
      <div className="shop-product-prices">
        <strong>{formatPrice(selectedPrice)}</strong>
        {product.oldPrice > selectedPrice && <del>{formatPrice(product.oldPrice)}</del>}
        {discountPercent && <span>{discountPercent}% off</span>}
      </div>
      {configuration?.price != null && homeOptions && <p className="home-card-price-label">{`${homeOptions.priceLabel || 'Manufacturer price'} · ${homeOptions.priceVerifiedAt}`}</p>}
      <div className="shop-product-actions">
        <button type="button" className="button-primary" onClick={() => addToCart(product)}><ShoppingCart size={16} /> Add to cart</button>
        <Link className="button-secondary" href={`/product-details?id=${encodeURIComponent(product.id)}`} aria-label={`View ${product.brand} ${product.name} details`}><ArrowRight size={17} /></Link>
      </div>
      {homeOptions && <div className="home-phone-options">
        <button type="button" className="home-options-toggle" aria-expanded={optionsOpen} aria-controls={`home-options-${product.id}`} onClick={() => setOptionsOpen(open => !open)}>
          <span>{optionsOpen ? 'Hide options' : 'RAM, storage & colors'}</span><ChevronDown size={15} aria-hidden="true" />
        </button>
        <div id={`home-options-${product.id}`} className="home-options-panel" hidden={!optionsOpen}>
          <div className="home-option-group">
            <span className="home-option-label">{homeOptions.configurations.some(option => option.ramGb == null) ? 'Storage options' : 'RAM & storage options'}</span>
            <div className="home-option-choices" role="group" aria-label={`${product.name} memory configurations`}>
              {homeOptions.configurations.map((option, index) => {
                const label = `${option.ramGb == null ? '' : `${option.ramGb}GB RAM · `}${formatStorage(option.storageGb)} storage`
                return <button type="button" key={`${option.ramGb ?? 'unlisted'}-${option.storageGb}`} className={selectedConfiguration === index ? 'selected' : ''} aria-pressed={selectedConfiguration === index} onClick={() => {
                  setSelectedConfiguration(index)
                  const availableColors = option.colors || homeOptions.colors
                  if (!availableColors.includes(selectedColor)) {
                    setSelectedColor(availableColors[0])
                    setFailedImage('')
                  }
                }}>{label}</button>
              })}
            </div>
          </div>
          {colors.length > 0
            ? <div className="home-option-group">
              <span className="home-option-label">Colors with manufacturer photos</span>
              <div className="home-option-choices home-color-choices" role="group" aria-label={`${product.name} colors`}>
                {colors.map(option => <button type="button" key={option} className={color === option ? 'selected' : ''} aria-pressed={color === option} onClick={() => {
                  setSelectedColor(option)
                  setFailedImage('')
                }}>{option}</button>)}
              </div>
            </div>
            : <p className="home-options-note">No verified manufacturer color photos are available for this phone yet, so color switching is unavailable.</p>}
          <p className="home-options-selection" aria-live="polite">
            Selected: {configuration.ramGb == null ? '' : `${configuration.ramGb}GB RAM · `}{formatStorage(configuration.storageGb)}{color ? ` · ${color}` : ''}
          </p>
          {homeOptions.sourceUrl && <a className="home-options-source" href={homeOptions.sourceUrl} target="_blank" rel="noreferrer">Manufacturer specifications</a>}
        </div>
      </div>}
    </div>
  </article>
}
