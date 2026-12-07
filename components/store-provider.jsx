'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const StoreContext = createContext(null)
const STORAGE_KEY = 'mobilemart-store-v1'

export function StoreProvider({ children }) {
  const [cart, setCart] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [ready, setReady] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      setCart(Array.isArray(saved.cart) ? saved.cart
        .filter(item => typeof item?.id === 'string' && Number.isInteger(Number(item.quantity)) && Number(item.quantity) > 0)
        .map(item => ({ id: item.id, quantity: Math.min(10, Number(item.quantity)) })) : [])
      setWishlist(Array.isArray(saved.wishlist) ? saved.wishlist : [])
    } catch {
      try { localStorage.removeItem(STORAGE_KEY) } catch { /* Storage can be disabled by the browser. */ }
    } finally {
      setReady(true)
    }
  }, [])

  useEffect(() => {
    if (ready) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ cart, wishlist })) } catch { /* Shopping state remains available for this page session. */ }
    }
  }, [cart, wishlist, ready])

  useEffect(() => {
    if (!notice) return undefined
    const timeout = window.setTimeout(() => setNotice(''), 2400)
    return () => window.clearTimeout(timeout)
  }, [notice])

  const value = useMemo(() => ({
    cart,
    wishlist,
    ready,
    notice,
    cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
    addToCart(product) {
      setCart(current => {
        const found = current.find(item => item.id === product.id)
        return found
          ? current.map(item => item.id === product.id ? { ...item, quantity: Math.min(10, item.quantity + 1) } : item)
          : [...current, { id: product.id, quantity: 1 }]
      })
      setNotice(`${product.brand} ${product.name} added to your cart`)
    },
    setQuantity(id, quantity) {
      setCart(current => current.map(item => item.id === id ? { ...item, quantity: Math.max(1, Math.min(10, quantity)) } : item))
    },
    clearCart() { setCart([]) },
    removeFromCart(id) {
      setCart(current => current.filter(item => item.id !== id))
    },
    toggleWishlist(product) {
      const wasSaved = wishlist.includes(product.id)
      setWishlist(current => wasSaved ? current.filter(id => id !== product.id) : [...current, product.id])
      setNotice(wasSaved ? 'Removed from your wishlist' : 'Saved to your wishlist')
    },
  }), [cart, wishlist, ready, notice])

  return <StoreContext.Provider value={value}>
    {children}
    <div className="store-notice" role="status" aria-live="polite" data-visible={Boolean(notice)}>{notice}</div>
  </StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used inside StoreProvider')
  return context
}
