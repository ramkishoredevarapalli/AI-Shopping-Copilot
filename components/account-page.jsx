'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, Heart, LogOut, PackageSearch, ShieldCheck, UserRound } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { StoreFooter, StoreHeader } from '@/components/mobilemart-home'
import { useStore } from '@/components/store-provider'

export default function AccountPage() {
  const router = useRouter()
  const { wishlist } = useStore()
  const [account, setAccount] = useState(null)
  const [loading, setLoading] = useState(true)
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    let active = true
    fetch('/api/auth/me', { cache: 'no-store' })
      .then(async response => {
        if (!response.ok) throw new Error('Sign in required')
        return response.json()
      })
      .then(data => { if (active) setAccount(data) })
      .catch(() => { if (active) router.replace('/login') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [router])

  async function signOut() {
    if (signingOut) return
    setSigningOut(true)
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined)
    router.replace('/')
    router.refresh()
  }

  return <div className="storefront"><StoreHeader /><main className="inner-page account-dashboard">
    <div className="page-heading"><span>YOUR AI-SHOPPING-COPILOT</span><h1>Account overview</h1><p>Manage your profile and saved shopping details.</p></div>
    {loading ? <div className="catalog-loading" role="status">Loading your account…</div> : account && <>
      <section className="account-welcome"><div className="account-avatar"><UserRound size={26} /></div><div><span>PROFILE</span><h2>Hello, {account.fullName}</h2><p>{account.email}</p></div><div className="account-secure"><ShieldCheck size={17} /> Signed in securely</div></section>
      <section className="account-links"><Link href="/wishlist"><span className="account-link-icon"><Heart /></span><span><strong>Wishlist</strong><small>{wishlist.length} saved {wishlist.length === 1 ? 'phone' : 'phones'}</small></span><ArrowRight /></Link><Link href="/orders"><span className="account-link-icon"><PackageSearch /></span><span><strong>Orders</strong><small>Order history integration is not available</small></span><ArrowRight /></Link></section>
      <div className="account-action-row"><Link href="/" className="button-primary">Back to shopping <ArrowRight size={16} /></Link><button type="button" className="button-secondary" onClick={signOut} disabled={signingOut}><LogOut size={16} /> {signingOut ? 'Signing out…' : 'Sign out'}</button></div>
    </>}
  </main><StoreFooter /></div>
}
