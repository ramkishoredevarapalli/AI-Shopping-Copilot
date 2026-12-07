import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { hasValidLocalSession } from '@/lib/local-auth'

function getRequestedPath(pathname, searchParams) {
  const query = new URLSearchParams()

  for (const [key, value] of Object.entries(searchParams || {})) {
    if (Array.isArray(value)) {
      for (const item of value) query.append(key, item)
    } else if (typeof value === 'string') {
      query.set(key, value)
    }
  }

  const search = query.toString()
  return search ? `${pathname}?${search}` : pathname
}

export default async function RequireSignIn({ pathname, searchParams, children }) {
  const cookieStore = await cookies()
  const token = cookieStore.get('mobilemart_session')?.value || ''
  const backend = process.env.AUTH_API_URL?.trim()
  let isAuthenticated

  if (backend) {
    try {
      const response = await fetch(`${backend}/api/auth/me`, {
        headers: { cookie: cookieStore.toString() },
        cache: 'no-store',
      })
      isAuthenticated = response.ok
    } catch {
      isAuthenticated = false
    }
  } else {
    isAuthenticated = await hasValidLocalSession(token)
  }

  if (!isAuthenticated) {
    if (pathname === '/') {
      redirect('/login')
    }

    const requestedPath = getRequestedPath(pathname, await searchParams)
    const query = new URLSearchParams({ next: requestedPath })
    redirect(`/login?${query}`)
  }

  return children
}
